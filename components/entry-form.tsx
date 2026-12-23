"use client";

import { type FormEvent, useState } from "react";
import { type FormErrors, previewEntry, validateEntry } from "@/lib/entry-form";
import { formatMoney, formatNumber, today } from "@/lib/format";
import type { DailyEntry, EntryForm as FormValues } from "@/lib/types";
import { useEntries } from "./entries-provider";
import { Field } from "./field";

const typed = (value: number) => String(value).replace(".", ",");

// Data, média e preço vêm preenchidos até a pessoa mexer neles.
function defaults(latest?: DailyEntry): FormValues {
  return {
    entryDate: today(),
    grossRevenue: "",
    kilometers: "",
    fuelEfficiency: latest ? typed(latest.fuel_efficiency) : "10",
    fuelPrice: latest ? typed(latest.fuel_price) : "",
  };
}

export function EntryForm() {
  const { status, entries, addEntry } = useEntries();
  const [edited, setEdited] = useState<Partial<FormValues>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const form = { ...defaults(entries[0]), ...edited };
  const preview = previewEntry(form);

  const bind = (field: keyof FormValues) => ({
    value: form[field],
    error: errors[field],
    onChange: (value: string) => {
      setEdited((current) => ({ ...current, [field]: value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
    },
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const result = validateEntry(form);
    if ("errors" in result) {
      setErrors(result.errors);
      requestAnimationFrame(() => element.querySelector<HTMLElement>("[aria-invalid]")?.focus());
      return;
    }
    setSaving(true);
    const saved = await addEntry(result.values);
    setSaving(false);
    if (saved) setEdited({ fuelEfficiency: form.fuelEfficiency, fuelPrice: form.fuelPrice });
  }

  return (
    <form onSubmit={submit} noValidate className="panel p-5 lg:sticky lg:top-6">
      <h1 className="text-xl font-semibold">Registrar dia</h1>

      <div className="mt-4 grid grid-cols-2 items-start gap-x-3 gap-y-4">
        <Field label="Data" type="date" {...bind("entryDate")} />
        <Field label="Faturamento" prefix="R$" inputMode="decimal" placeholder="350,00" autoComplete="off" {...bind("grossRevenue")} />
        <Field label="Distância" suffix="km" inputMode="decimal" placeholder="180" autoComplete="off" {...bind("kilometers")} />
        <Field label="Média do carro" suffix="km/L" inputMode="decimal" placeholder="10" autoComplete="off" {...bind("fuelEfficiency")} />
        <Field label="Gasolina, por litro" prefix="R$" inputMode="decimal" placeholder="5,89" autoComplete="off" className="col-span-2" {...bind("fuelPrice")} />
      </div>

      <dl className="mt-5 grid gap-1.5 border-t border-line pt-4">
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

      <button disabled={saving || status === "loading"} className="button mt-4 w-full">
        {saving ? "Salvando…" : status === "loading" ? "Carregando…" : "Salvar dia"}
      </button>
    </form>
  );
}
