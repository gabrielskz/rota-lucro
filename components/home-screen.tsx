"use client";

import { summarize } from "@/lib/calculations";
import { useEntries } from "./entries-provider";
import { EntryForm } from "./entry-form";
import { EntryList } from "./entry-list";
import { MonthContent } from "./month-content";
import { MonthPicker } from "./month-picker";
import { MonthSummary } from "./month-summary";

export function HomeScreen() {
  const { monthEntries, deleteEntry } = useEntries();

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[23rem_minmax(0,1fr)] lg:gap-8">
      <EntryForm />
      <div className="grid gap-3">
        <MonthPicker />
        <MonthContent emptyHint="Salve um dia no formulário e o resumo aparece aqui.">
          <MonthSummary totals={summarize(monthEntries)} />
          <section className="panel mt-3 px-5 pt-5 pb-1 sm:px-6">
            <h2 className="text-lg font-semibold">Lançamentos</h2>
            <EntryList entries={monthEntries} onDelete={(entry) => void deleteEntry(entry)} />
          </section>
        </MonthContent>
      </div>
    </div>
  );
}
