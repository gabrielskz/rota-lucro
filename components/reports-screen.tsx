"use client";

import { summarize, totalsByDay } from "@/lib/calculations";
import { formatMoney } from "@/lib/format";
import { DailyChart } from "./daily-chart";
import { useEntries } from "./entries-provider";
import { EntryList, EntryTable } from "./entry-list";
import { MonthContent } from "./month-content";
import { MonthPicker } from "./month-picker";
import { MonthSummary, Stat } from "./month-summary";

export function ReportsScreen() {
  const { month, monthEntries } = useEntries();
  const totals = summarize(monthEntries);

  return (
    <div className="grid gap-3">
      <h1 className="sr-only">Relatório mensal</h1>
      <MonthPicker />
      <MonthContent emptyHint="Escolha outro mês ou registre um dia na tela inicial.">
        <div className="grid gap-6 lg:grid-cols-2">
          <MonthSummary totals={totals} />
          <DailyChart key={month} month={month} days={totalsByDay(monthEntries)} />
        </div>
        <section aria-label="Médias" className="panel mt-3 p-5 sm:p-6">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Lucro por dia" value={formatMoney(totals.profit / totals.days)} />
            <Stat label="Faturamento por dia" value={formatMoney(totals.gross / totals.days)} />
            <Stat label="Lucro por km" value={formatMoney(totals.kilometers > 0 ? totals.profit / totals.kilometers : 0)} />
            <Stat label="Gasolina por km" value={formatMoney(totals.kilometers > 0 ? totals.fuel / totals.kilometers : 0)} />
          </dl>
        </section>
        <section className="panel mt-3 px-5 pt-5 pb-1 sm:px-6">
          <h2 className="text-lg font-semibold">Dia a dia</h2>
          <div className="md:hidden">
            <EntryList entries={monthEntries} />
          </div>
          <div className="hidden md:block">
            <EntryTable entries={monthEntries} />
          </div>
        </section>
      </MonthContent>
    </div>
  );
}
