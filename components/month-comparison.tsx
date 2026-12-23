"use client";

import { compareWithPreviousMonth, summarize } from "@/lib/calculations";
import { currentMonth, formatMoney, formatMonthName, today } from "@/lib/format";
import { useEntries } from "./entries-provider";

/** "R$ 320,00 a mais que em novembro, até o dia 23" */
export function MonthComparison({ month, className = "" }: { month: string; className?: string }) {
  const { entries } = useEntries();
  const comparison = compareWithPreviousMonth(entries, month, today());
  if (!comparison) return null;

  const { difference, previous, untilDay } = comparison;
  const name = formatMonthName(previous);
  const amount = formatMoney(Math.abs(difference));
  return (
    <p className={`text-balance text-muted ${className}`}>
      {difference === 0 ? `Igual a ${name}` : `${amount} a ${difference > 0 ? "mais" : "menos"} que em ${name}`}
      {untilDay && `, até o dia ${untilDay}`}
    </p>
  );
}

/** Lucro do mês atual antes do formulário no celular, onde o resumo completo fica abaixo da dobra. */
export function MonthGlance() {
  const { entries, status } = useEntries();
  const month = currentMonth();
  const { profit } = summarize(entries.filter((entry) => entry.entry_date.startsWith(month)));

  return (
    <section aria-label="Lucro do mês atual" className="px-1 lg:hidden">
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-medium">Lucro em {formatMonthName(month)}</span>
        <span className={`text-2xl font-semibold ${profit < 0 ? "text-danger" : ""}`}>
          {status === "ready" ? formatMoney(profit) : "—"}
        </span>
      </p>
      <MonthComparison month={month} className="text-right text-sm" />
    </section>
  );
}
