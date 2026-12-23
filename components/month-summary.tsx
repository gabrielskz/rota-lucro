import type { Summary } from "@/lib/calculations";
import { formatMoney, formatNumber } from "@/lib/format";
import { MonthComparison } from "./month-comparison";

export function MonthSummary({ month, totals }: { month: string; totals: Summary }) {
  const { gross, fuel, profit, kilometers, days } = totals;
  // Se a gasolina custou mais que o faturamento, ela ocupa a barra inteira.
  const fuelShare = gross > 0 ? Math.min(100, Math.round((fuel / gross) * 100)) : fuel > 0 ? 100 : 0;
  const profitShare = 100 - fuelShare;

  return (
    <section aria-label="Resumo do mês" className="panel p-5 sm:p-6">
      <p className="text-muted">Lucro líquido</p>
      <p className={`mt-2 text-[clamp(2.25rem,11vw,3rem)] leading-none font-semibold tracking-tight ${profit < 0 ? "text-danger" : ""}`}>
        {formatMoney(profit)}
      </p>
      <MonthComparison month={month} className="mt-2" />

      {days > 0 && (
        <div className="mt-6">
          <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
            {profitShare > 0 && <span className="bg-profit" style={{ width: `${profitShare}%` }} />}
            {fuelShare > 0 && <span className="flex-1 bg-fuel" />}
          </div>
          <p className="mt-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
            <Share color="bg-profit" label="Lucro" value={profitShare} />
            <Share color="bg-fuel" label="Gasolina" value={fuelShare} />
          </p>
          {profit < 0 && <p className="mt-2 text-danger">A gasolina custou mais do que você faturou neste mês.</p>}
        </div>
      )}

      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-line pt-5 sm:grid-cols-4">
        <Stat label="Faturamento" value={formatMoney(gross)} />
        <Stat label="Gasolina" value={formatMoney(fuel)} />
        <Stat label="Distância" value={`${formatNumber(kilometers)} km`} />
        <Stat label="Dias trabalhados" value={String(days)} />
      </dl>
    </section>
  );
}

function Share({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <span className="flex items-center gap-2 text-muted">
      <span className={`h-2.5 w-2.5 rounded-sm ${color}`} aria-hidden="true" />
      {label} {value}%
    </span>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold">{value}</dd>
    </div>
  );
}
