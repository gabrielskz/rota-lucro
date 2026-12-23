"use client";

import { useState } from "react";
import { summarize } from "@/lib/calculations";
import type { DailyEntry } from "@/lib/types";
import { useEntries } from "./entries-provider";
import { EntryDialog } from "./entry-dialog";
import { EntryForm } from "./entry-form";
import { EntryList } from "./entry-list";
import { MonthGlance } from "./month-comparison";
import { MonthContent } from "./month-content";
import { MonthPicker } from "./month-picker";
import { MonthSummary } from "./month-summary";

export function HomeScreen() {
  const { month, monthEntries } = useEntries();
  const [editing, setEditing] = useState<DailyEntry | null>(null);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[23rem_minmax(0,1fr)] lg:gap-8">
      <div className="grid gap-4 lg:sticky lg:top-6">
        <MonthGlance />
        <section className="panel p-5">
          <h1 className="text-xl font-semibold">Registrar dia</h1>
          <EntryForm />
        </section>
      </div>
      <div className="grid gap-3">
        <MonthPicker />
        <MonthContent emptyHint="Salve um dia no formulário e o resumo aparece aqui.">
          <MonthSummary month={month} totals={summarize(monthEntries)} />
          <section className="panel mt-3 px-5 pt-5 pb-1 sm:px-6">
            <h2 className="text-lg font-semibold">Lançamentos</h2>
            <EntryList entries={monthEntries} onEdit={setEditing} />
          </section>
        </MonthContent>
      </div>
      {editing && <EntryDialog entry={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
