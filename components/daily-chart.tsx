"use client";

import { useState } from "react";
import type { DayTotal } from "@/lib/calculations";
import { daysInMonth, formatDay, formatMoney } from "@/lib/format";

const axisLabel = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

/** Menor passo "redondo" (1, 2 ou 5 × 10ⁿ) que cobre o intervalo com cerca de três linhas. */
function axisStep(range: number) {
  const rough = range / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  return ([1, 2, 5, 10].find((factor) => factor * power >= rough) ?? 10) * power;
}

export function DailyChart({ month, days }: { month: string; days: DayTotal[] }) {
  const [selected, setSelected] = useState<string | null>(null);

  const best = days.reduce((top, day) => (day.profit > top.profit ? day : top));
  const active = days.find((day) => day.date === selected) ?? best;

  const highest = Math.max(0, ...days.map((day) => day.profit));
  const lowest = Math.min(0, ...days.map((day) => day.profit));
  const step = axisStep(Math.max(1, highest - lowest));
  const top = Math.ceil(highest / step) * step;
  const range = top - lowest || step;
  const firstTick = Math.ceil(lowest / step);
  const ticks = Array.from({ length: Math.round(top / step) - firstTick + 1 }, (_, index) => (firstTick + index) * step);
  const position = (value: number) => ((value - lowest) / range) * 100;

  const byDate = new Map(days.map((day) => [day.date, day]));
  const dates = Array.from({ length: daysInMonth(month) }, (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`);

  return (
    <section className="panel flex flex-col p-5 sm:p-6" aria-label="Lucro por dia">
      <h2 className="text-muted">Lucro por dia</h2>
      <p className="mt-1 text-lg" aria-live="polite">
        <span className="font-semibold">{formatMoney(active.profit)}</span>{" "}
        <span className="text-muted">
          {selected ? formatDay(active.date) : `no melhor dia, ${formatDay(active.date).toLowerCase()}`}
        </span>
      </p>

      <div className="mt-6 flex min-h-48 flex-1 gap-2">
        <div className="relative w-14 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-0 translate-y-1/2 whitespace-nowrap" style={{ bottom: `${position(tick)}%` }}>
              {axisLabel.format(tick)}
            </span>
          ))}
        </div>
        <div className="relative flex min-w-0 flex-1" onPointerLeave={() => setSelected(null)}>
          {ticks.map((tick) => (
            <span
              key={tick}
              aria-hidden="true"
              className={`absolute inset-x-0 h-px ${tick === 0 ? "bg-control" : "bg-line"}`}
              style={{ bottom: `${position(tick)}%` }}
            />
          ))}
          {dates.map((date) => {
            const day = byDate.get(date);
            if (!day) return <span key={date} className="flex-1" />;
            const negative = day.profit < 0;
            return (
              <button
                key={date}
                type="button"
                aria-label={`${formatDay(date)}: ${formatMoney(day.profit)}`}
                onPointerEnter={() => setSelected(date)}
                onFocus={() => setSelected(date)}
                onBlur={() => setSelected(null)}
                onClick={() => setSelected(date)}
                className="relative flex-1"
              >
                <span
                  className={`absolute inset-x-px mx-auto max-w-6 transition-opacity ${negative ? "rounded-b bg-danger" : "rounded-t bg-profit"} ${selected && selected !== date ? "opacity-40" : ""}`}
                  style={{
                    bottom: `${position(Math.min(0, day.profit))}%`,
                    height: `max(2px, ${(Math.abs(day.profit) / range) * 100}%)`,
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-3 flex pl-16 text-xs text-muted" aria-hidden="true">
        {dates.map((date, index) => (
          <span key={date} className="flex w-0 flex-1 justify-center">
            {index === 0 || (index + 1) % 5 === 0 ? index + 1 : ""}
          </span>
        ))}
      </div>
    </section>
  );
}
