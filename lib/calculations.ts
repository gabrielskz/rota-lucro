import { shiftMonth } from "./format";
import type { DailyEntry } from "./types";

/**
 * Lê um número digitado no padrão brasileiro. Retorna null quando o texto não é um número,
 * para que um erro de digitação nunca seja salvo como zero.
 *
 * "1.250" é ambíguo: com `grouping` vale 1250 (dinheiro, km); sem ele vale 1,25 (preço, km/L).
 */
export function parseDecimal(value: string, { grouping = false } = {}): number | null {
  const text = value.replace(/R\$|\s/g, "");
  let normalized = text;

  if (/^\d{1,3}(\.\d{3})+,\d*$/.test(text)) normalized = text.replaceAll(".", "").replace(",", ".");
  else if (/^\d*,\d*$/.test(text)) normalized = text.replace(",", ".");
  else if (/^[1-9]\d{0,2}(\.\d{3}){2,}$/.test(text)) normalized = text.replaceAll(".", "");
  else if (grouping && /^[1-9]\d{0,2}\.\d{3}$/.test(text)) normalized = text.replace(".", "");

  if (!/^(\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
  return Number(normalized);
}

export function calculateFuelCost(kilometers: number, efficiency: number, fuelPrice: number) {
  if (kilometers < 0 || efficiency <= 0 || fuelPrice < 0) return 0;
  return (kilometers / efficiency) * fuelPrice;
}

export function round(value: number, digits = 2) {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function summarize(entries: DailyEntry[]) {
  const totals = { gross: 0, fuel: 0, profit: 0, kilometers: 0, minutes: 0 };
  let timedProfit = 0;
  for (const entry of entries) {
    totals.gross += Number(entry.gross_revenue);
    totals.fuel += Number(entry.fuel_cost);
    totals.profit += Number(entry.net_profit);
    totals.kilometers += Number(entry.kilometers);
    if (entry.worked_minutes) {
      totals.minutes += entry.worked_minutes;
      timedProfit += Number(entry.net_profit);
    }
  }
  return {
    ...totals,
    // Dois lançamentos na mesma data (Uber e 99, por exemplo) são um único dia trabalhado.
    days: new Set(entries.map((entry) => entry.entry_date)).size,
    profitPerKm: totals.kilometers > 0 ? totals.profit / totals.kilometers : null,
    // Só entra o lucro dos lançamentos com horas; o dos outros inflaria a média.
    profitPerHour: totals.minutes > 0 ? timedProfit / (totals.minutes / 60) : null,
  };
}

export type Summary = ReturnType<typeof summarize>;

/** Resumo de cada app usado no período; null reúne os lançamentos não separados. */
export function totalsByPlatform(entries: DailyEntry[]) {
  return (["uber", "99", null] as const)
    .map((platform) => ({ platform, entries: entries.filter((entry) => (entry.platform ?? null) === platform) }))
    .filter((group) => group.entries.length > 0)
    .map((group) => ({ platform: group.platform, ...summarize(group.entries) }));
}

/**
 * Compara o lucro do mês com o do anterior. No mês em andamento, compara só até o mesmo dia,
 * porque um mês pela metade sempre pareceria pior que um completo.
 */
export function compareWithPreviousMonth(entries: DailyEntry[], month: string, today: string) {
  const previous = shiftMonth(month, -1);
  const untilDay = today.startsWith(month) ? today.slice(8) : null;
  const inPeriod = (target: string) =>
    entries.filter(
      ({ entry_date }) => entry_date.startsWith(target) && (untilDay === null || entry_date.slice(8) <= untilDay),
    );
  const before = inPeriod(previous);
  if (before.length === 0) return null;
  return {
    previous,
    untilDay: untilDay === null ? null : Number(untilDay),
    difference: round(summarize(inPeriod(month)).profit - summarize(before).profit),
  };
}

export type DayTotal = Summary & { date: string };

export function totalsByDay(entries: DailyEntry[]): DayTotal[] {
  const groups = new Map<string, DailyEntry[]>();
  for (const entry of entries) {
    groups.set(entry.entry_date, [...(groups.get(entry.entry_date) ?? []), entry]);
  }
  return [...groups]
    .map(([date, group]) => ({ date, ...summarize(group) }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function sortEntries(entries: DailyEntry[]) {
  return [...entries].sort(
    (a, b) => b.entry_date.localeCompare(a.entry_date) || b.created_at.localeCompare(a.created_at),
  );
}
