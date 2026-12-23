const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const pricePerLiter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 3,
});
const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const month = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
const day = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" });

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const formatMoney = (value: number) => currency.format(value).replace("-", "−");
export const formatFuelPrice = (value: number) => pricePerLiter.format(value);
export const formatNumber = (value: number) => decimal.format(value);

/** "2026-12" vira "Dezembro de 2026". */
export const formatMonth = (value: string) => capitalize(month.format(new Date(`${value}-01T12:00:00Z`)));

/** "2026-12-23" vira "Qua., 23/12" */
export const formatDay = (value: string) => capitalize(day.format(new Date(`${value}T12:00:00Z`)));

/** Data de hoje no fuso do aparelho, como AAAA-MM-DD. */
export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export const currentMonth = () => today().slice(0, 7);

export function shiftMonth(value: string, amount: number) {
  const [year, monthNumber] = value.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1 + amount, 1)).toISOString().slice(0, 7);
}

export function daysInMonth(value: string) {
  const [year, monthNumber] = value.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
}
