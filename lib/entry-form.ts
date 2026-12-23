import { calculateFuelCost, parseDecimal, round } from "./calculations";
import { today } from "./format";
import type { DailyEntry, EntryForm } from "./types";

export type EntryValues = Omit<DailyEntry, "id" | "user_id" | "created_at">;
type NumericField = "grossRevenue" | "uberRevenue" | "otherRevenue" | "kilometers" | "fuelEfficiency" | "fuelPrice";
export type FormErrors = Partial<Record<keyof EntryForm, string>>;

// Limites e casas decimais acompanham as colunas de supabase/schema.sql.
const FIELDS: Record<NumericField, { grouping: boolean; digits: number; max: number; allowZero?: boolean }> = {
  grossRevenue: { grouping: true, digits: 2, max: 999_999, allowZero: true },
  uberRevenue: { grouping: true, digits: 2, max: 999_999, allowZero: true },
  otherRevenue: { grouping: true, digits: 2, max: 999_999, allowZero: true },
  kilometers: { grouping: true, digits: 2, max: 99_999 },
  fuelEfficiency: { grouping: false, digits: 2, max: 999 },
  fuelPrice: { grouping: false, digits: 3, max: 999 },
};

const typed = (value: number) => String(value).replace(".", ",");

const typedMoney = (value: number) => value.toFixed(2).replace(".", ",");

/** Formulário de um dia novo: média e preço vêm do último lançamento. */
export function newForm(latest?: DailyEntry): EntryForm {
  return {
    entryDate: today(),
    platform: "",
    grossRevenue: "",
    uberRevenue: "",
    otherRevenue: "",
    kilometers: "",
    hours: "",
    minutes: "",
    fuelEfficiency: latest ? typed(latest.fuel_efficiency) : "10",
    fuelPrice: latest ? typed(latest.fuel_price) : "",
  };
}

export function formFromEntry(entry: DailyEntry): EntryForm {
  const minutes = entry.worked_minutes ?? 0;
  const gross = Number(entry.gross_revenue);
  const uber = entry.uber_revenue ?? null;
  return {
    entryDate: entry.entry_date,
    platform: entry.platform ?? (uber === null ? "" : "both"),
    grossRevenue: uber === null ? typedMoney(gross) : "",
    uberRevenue: uber === null ? "" : typedMoney(uber),
    otherRevenue: uber === null ? "" : typedMoney(round(gross - uber)),
    kilometers: typed(entry.kilometers),
    hours: minutes ? String(Math.floor(minutes / 60)) : "",
    minutes: minutes % 60 ? String(minutes % 60) : "",
    fuelEfficiency: typed(entry.fuel_efficiency),
    fuelPrice: typed(entry.fuel_price),
  };
}

/** Horas são opcionais: null quando vazias, undefined quando inválidas. */
function readMinutes(form: EntryForm) {
  const hours = form.hours.trim();
  const minutes = form.minutes.trim();
  if (!hours && !minutes) return null;
  if (!/^\d*$/.test(hours) || !/^\d*$/.test(minutes) || Number(minutes) > 59) return undefined;
  const total = Number(hours) * 60 + Number(minutes);
  return total > 0 && total <= 24 * 60 ? total : undefined;
}

export function readField(form: EntryForm, field: NumericField) {
  const { grouping, digits } = FIELDS[field];
  const value = parseDecimal(form[field], { grouping });
  return value === null ? null : round(value, digits);
}

/** Faturamento do dia: um valor só ou, com os dois apps, a soma deles. */
export function readGross(form: EntryForm) {
  if (form.platform !== "both") return readField(form, "grossRevenue") ?? 0;
  return round((readField(form, "uberRevenue") ?? 0) + (readField(form, "otherRevenue") ?? 0));
}

/** Estimativa mostrada enquanto a pessoa digita; campos vazios contam como zero. */
export function previewEntry(form: EntryForm) {
  const kilometers = readField(form, "kilometers") ?? 0;
  const efficiency = readField(form, "fuelEfficiency") ?? 0;
  const fuel = round(calculateFuelCost(kilometers, efficiency, readField(form, "fuelPrice") ?? 0));
  return {
    fuel,
    profit: round(readGross(form) - fuel),
    liters: efficiency > 0 ? kilometers / efficiency : 0,
  };
}

/** `original` é o lançamento em edição; os antigos, que não têm app, podem continuar sem. */
export function validateEntry(form: EntryForm, original?: DailyEntry): { values: EntryValues } | { errors: FormErrors } {
  const errors: FormErrors = {};
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(form.entryDate)) errors.entryDate = "Escolha uma data válida.";

  if (!form.platform && !(original && !original.platform && original.uber_revenue == null)) errors.platform = "Escolha o app.";
  const minutes = readMinutes(form);
  if (minutes === undefined) errors.hours = "Máximo de 24 h, com minutos até 59.";

  const unused: NumericField[] = form.platform === "both" ? ["grossRevenue"] : ["uberRevenue", "otherRevenue"];
  for (const field of Object.keys(FIELDS) as NumericField[]) {
    if (unused.includes(field)) continue;
    const { max, allowZero } = FIELDS[field];
    const value = readField(form, field);
    if (!form[field].trim()) errors[field] = "Preencha este campo.";
    else if (value === null) errors[field] = "Digite só números, como 5,89.";
    else if (value === 0 && !allowZero) errors[field] = "Precisa ser maior que zero.";
    else if (value > max) errors[field] = "Valor alto demais. Confira.";
  }
  if (minutes === undefined || Object.keys(errors).length > 0) return { errors };

  const { fuel, profit } = previewEntry(form);
  return {
    values: {
      entry_date: form.entryDate,
      platform: form.platform === "uber" || form.platform === "99" ? form.platform : null,
      worked_minutes: minutes,
      gross_revenue: readGross(form),
      uber_revenue: form.platform === "both" ? readField(form, "uberRevenue")! : null,
      kilometers: readField(form, "kilometers")!,
      fuel_efficiency: readField(form, "fuelEfficiency")!,
      fuel_price: readField(form, "fuelPrice")!,
      fuel_cost: fuel,
      net_profit: profit,
    },
  };
}
