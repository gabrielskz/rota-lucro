"use client";

import { type FormEvent, useState } from "react";
import { type FormErrors, formFromEntry, newForm, previewEntry, readField, readGross, validateEntry } from "@/lib/entry-form";
import { formatMoney, formatNumber } from "@/lib/format";
import type { DailyEntry, EntryForm as FormValues } from "@/lib/types";
import { useEntries } from "./entries-provider";
import { DurationField, Field, PlatformField } from "./field";

/** Registra um dia novo ou, com `entry`, altera um lançamento existente. */
export function EntryForm({ entry, onSaved }: { entry?: DailyEntry; onSaved?: () => void }) {
  const { status, entries, saveEntry } = useEntries();
  // Só o que a pessoa mexeu; o resto acompanha a data de hoje e o último lançamento.
  const [edited, setEdited] = useState<Partial<FormValues>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const form = { ...(entry ? formFromEntry(entry) : newForm(entries[0])), ...edited };
  const preview = previewEntry(form);
  const both = form.platform === "both";
  const previousTotal = both ? readField(form, "grossRevenue") : null;

  const change = (values: Partial<FormValues>) => {
    setEdited((current) => ({ ...current, ...values }));
    setErrors((current) => {
      const next = { ...current };
      for (const field of Object.keys(values) as (keyof FormValues)[]) delete next[field];
      if ("minutes" in values) delete next.hours;
      return next;
    });
  };
  const bind = (field: Exclude<keyof FormValues, "platform">) => ({
    value: form[field],
    error: errors[field],
    onChange: (value: string) => change({ [field]: value }),
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const result = validateEntry(form, entry);
    if ("errors" in result) {
      setErrors(result.errors);
      requestAnimationFrame(() => element.querySelector<HTMLElement>("[data-invalid='true'] input")?.focus());
      return;
    }
    setSaving(true);
    setFailed(false);
    const saved = await saveEntry(result.values, entry);
    setSaving(false);
    setFailed(!saved);
    if (!saved) return;
    setEdited({ fuelEfficiency: form.fuelEfficiency, fuelPrice: form.fuelPrice });
    onSaved?.();
  }

  const label = entry ? "Salvar alterações" : "Salvar dia";

  return (
    <form onSubmit={submit} noValidate className="mt-3">
      <div className="grid grid-cols-2 items-start gap-x-3 gap-y-4">
        <PlatformField value={form.platform} error={errors.platform} onChange={(platform) => change({ platform })} />
        {both && (
          <>
            <Field label="Valor na Uber" prefix="R$" inputMode="decimal" placeholder="200,00" autoComplete="off" {...bind("uberRevenue")} />
            <Field label="Valor na 99" prefix="R$" inputMode="decimal" placeholder="150,00" autoComplete="off" {...bind("otherRevenue")} />
            {previousTotal !== null && previousTotal !== readGross(form) && (
              <p className="col-span-2 -mt-2 text-sm text-muted">
                O total informado antes era {formatMoney(previousTotal)}. Agora soma {formatMoney(readGross(form))}.
              </p>
            )}
          </>
        )}
        <Field label="Data" type="date" className={both ? "col-span-2" : undefined} {...bind("entryDate")} />
        {!both && (
          <Field label="Faturamento" prefix="R$" inputMode="decimal" placeholder="350,00" autoComplete="off" {...bind("grossRevenue")} />
        )}
        <Field label="Distância" suffix="km" inputMode="decimal" placeholder="180" autoComplete="off" {...bind("kilometers")} />
        <DurationField
          hours={form.hours}
          minutes={form.minutes}
          error={errors.hours}
          onChange={change}
        />
        <Field label="Média do carro" suffix="km/L" inputMode="decimal" placeholder="10" autoComplete="off" {...bind("fuelEfficiency")} />
        <Field label="Gasolina, por litro" prefix="R$" inputMode="decimal" placeholder="5,89" autoComplete="off" {...bind("fuelPrice")} />
      </div>

      <dl className="mt-5 grid gap-1.5 border-t border-line pt-4">
        {both && (
          <div className="flex justify-between gap-3 text-muted">
            <dt>Uber + 99</dt>
            <dd>{formatMoney(readGross(form))}</dd>
          </div>
        )}
        <div className="flex justify-between gap-3 text-muted">
          <dt>Gasolina ({formatNumber(preview.liters)} L)</dt>
          <dd>{formatMoney(-preview.fuel || 0)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="font-medium">Lucro do dia</dt>
          <dd className={`text-2xl font-semibold ${preview.profit < 0 ? "text-danger" : "text-profit"}`}>
            {formatMoney(preview.profit)}
          </dd>
        </div>
      </dl>

      {failed && (
        <p role="alert" className="mt-3 text-danger">
          Não foi possível salvar. Verifique a internet e tente de novo.
        </p>
      )}
      <button disabled={saving || status === "loading"} className="button mt-4 w-full">
        {saving ? "Salvando…" : status === "loading" ? "Carregando…" : label}
      </button>
    </form>
  );
}
