"use client";

import { summarize, totalsByDay } from "@/lib/calculations";
import { formatDuration, formatMoney, formatRate } from "@/lib/format";
import { DailyChart } from "./daily-chart";
import { useEntries } from "./entries-provider";
import { EntryList, EntryTable } from "./entry-list";
import { MonthContent } from "./month-content";
import { MonthPicker } from "./month-picker";
import { MonthSummary, Stat } from "./month-summary";
import { PlatformComparison } from "./platform-comparison";

export function ReportsScreen() {
  const { month, monthEntries } = useEntries();
  const totals = summarize(monthEntries);
  const untimed = monthEntries.filter((entry) => !entry.worked_minutes).length;

  return (
    <div className="grid gap-3">
      <h1 className="sr-only">Relatório mensal</h1>
      <MonthPicker />
      <MonthContent emptyHint="Escolha outro mês ou registre um dia na tela inicial.">
        <div className="grid gap-6 lg:grid-cols-2">
          <MonthSummary month={month} totals={totals} />
          <DailyChart key={month} month={month} days={totalsByDay(monthEntries)} />
        </div>
        <section aria-label="Médias" className="panel mt-3 p-5 sm:p-6">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Stat label="Lucro por dia" value={formatMoney(totals.profit / totals.days)} />
            <Stat label="Faturamento por dia" value={formatMoney(totals.gross / totals.days)} />
            <Stat label="Lucro por km" value={formatRate(totals.profitPerKm)} />
            <Stat label="Lucro por hora" value={formatRate(totals.profitPerHour)} />
            <Stat label="Horas trabalhadas" value={totals.minutes > 0 ? formatDuration(totals.minutes) : "—"} />
            <Stat label="Gasolina por km" value={formatMoney(totals.kilometers > 0 ? totals.fuel / totals.kilometers : 0)} />
          </dl>
          {untimed > 0 && untimed < monthEntries.length && (
            <p className="mt-4 text-sm text-muted">
              O lucro por hora considera só os lançamentos com horas. {untimed === 1 ? "Falta 1" : `Faltam ${untimed}`}.
            </p>
          )}
        </section>
        <PlatformComparison entries={monthEntries} />
        <section className="panel mt-3 px-5 pt-5 pb-1 sm:px-6">
          <h2 className="text-lg font-semibold">Dia a dia</h2>
          <div className="lg:hidden">
            <EntryList entries={monthEntries} />
          </div>
          <div className="hidden lg:block">
            <EntryTable entries={monthEntries} />
          </div>
        </section>
      </MonthContent>
    </div>
  );
}
