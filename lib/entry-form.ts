import { calculateFuelCost, parseDecimal, round } from "./calculations";
import type { DailyEntry, EntryForm } from "./types";

export type EntryValues = Omit<DailyEntry, "id" | "user_id" | "created_at">;
export type NumericField = Exclude<keyof EntryForm, "entryDate">;
export type FormErrors = Partial<Record<keyof EntryForm, string>>;

// Limites e casas decimais acompanham as colunas de supabase/schema.sql.
const FIELDS: Record<NumericField, { grouping: boolean; digits: number; max: number; allowZero?: boolean }> = {
  grossRevenue: { grouping: true, digits: 2, max: 999_999, allowZero: true },
  kilometers: { grouping: true, digits: 2, max: 99_999 },
  fuelEfficiency: { grouping: false, digits: 2, max: 999 },
  fuelPrice: { grouping: false, digits: 3, max: 999 },
};

export function readField(form: EntryForm, field: NumericField) {
  const { grouping, digits } = FIELDS[field];
  const value = parseDecimal(form[field], { grouping });
  return value === null ? null : round(value, digits);
}

/** Estimativa mostrada enquanto a pessoa digita; campos vazios contam como zero. */
export function previewEntry(form: EntryForm) {
  const kilometers = readField(form, "kilometers") ?? 0;
  const efficiency = readField(form, "fuelEfficiency") ?? 0;
  const fuel = round(calculateFuelCost(kilometers, efficiency, readField(form, "fuelPrice") ?? 0));
  return {
    fuel,
    profit: round((readField(form, "grossRevenue") ?? 0) - fuel),
    liters: efficiency > 0 ? kilometers / efficiency : 0,
  };
}

export function validateEntry(form: EntryForm): { values: EntryValues } | { errors: FormErrors } {
  const errors: FormErrors = {};
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(form.entryDate)) errors.entryDate = "Escolha uma data válida.";

  for (const field of Object.keys(FIELDS) as NumericField[]) {
    const { max, allowZero } = FIELDS[field];
    const value = readField(form, field);
    if (!form[field].trim()) errors[field] = "Preencha este campo.";
    else if (value === null) errors[field] = "Digite só números, como 5,89.";
    else if (value === 0 && !allowZero) errors[field] = "Precisa ser maior que zero.";
    else if (value > max) errors[field] = "Valor alto demais. Confira.";
  }
  if (Object.keys(errors).length > 0) return { errors };

  const { fuel, profit } = previewEntry(form);
  return {
    values: {
      entry_date: form.entryDate,
      gross_revenue: readField(form, "grossRevenue")!,
      kilometers: readField(form, "kilometers")!,
      fuel_efficiency: readField(form, "fuelEfficiency")!,
      fuel_price: readField(form, "fuelPrice")!,
      fuel_cost: fuel,
      net_profit: profit,
    },
  };
}
