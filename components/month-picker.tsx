"use client";

import { currentMonth, formatMonth, shiftMonth } from "@/lib/format";
import { useEntries } from "./entries-provider";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

const stepClass = "grid h-11 w-11 place-items-center rounded-lg text-muted hover:bg-sunken hover:text-ink";

export function MonthPicker() {
  const { entries, month, setMonth } = useEntries();
  const months = new Set([currentMonth(), month, ...entries.map((entry) => entry.entry_date.slice(0, 7))]);

  return (
    <div className="-ml-3 flex items-center">
      <button type="button" className={stepClass} aria-label="Mês anterior" onClick={() => setMonth(shiftMonth(month, -1))}>
        <ChevronLeftIcon className="h-5 w-5" />
      </button>
      <select
        aria-label="Mês"
        value={month}
        onChange={(event) => setMonth(event.target.value)}
        className="h-11 appearance-none rounded-lg bg-transparent px-2 text-center text-xl font-semibold hover:bg-sunken"
      >
        {[...months].sort().reverse().map((value) => (
          <option key={value} value={value} className="bg-surface text-base">
            {formatMonth(value)}
          </option>
        ))}
      </select>
      <button type="button" className={stepClass} aria-label="Próximo mês" onClick={() => setMonth(shiftMonth(month, 1))}>
        <ChevronRightIcon className="h-5 w-5" />
      </button>
    </div>
  );
}
