import { totalsByPlatform } from "@/lib/calculations";
import { formatMoney, formatRate, PLATFORM_LABELS } from "@/lib/format";
import type { DailyEntry } from "@/lib/types";

export function PlatformComparison({ entries }: { entries: DailyEntry[] }) {
  const groups = totalsByPlatform(entries);
  const uber = groups.find((group) => group.platform === "uber");
  const other = groups.find((group) => group.platform === "99");
  if (!uber && !other) return null;

  const hasSplitDays = entries.some((entry) => !entry.platform && entry.uber_revenue != null);
  const hasRates = Boolean(uber?.profitPerKm != null || other?.profitPerKm != null);

  return (
    <section className="panel mt-3 px-5 py-5 sm:px-6">
      <h2 className="text-lg font-semibold">Uber e 99</h2>
      {uber && other && <p className="mt-1 text-muted">{headline(uber, other)}</p>}
      <dl className="mt-2 divide-y divide-line">
        {groups.map((group) => (
          <div key={group.platform} className="py-3 sm:flex sm:items-baseline sm:gap-6">
            <dt className="font-medium sm:w-28">{group.platform ? PLATFORM_LABELS[group.platform] : "Sem separar"}</dt>
            <dd className="mt-1 grid flex-1 grid-cols-2 gap-x-4 gap-y-2 sm:mt-0 sm:grid-cols-4">
              <Value label="Faturamento" value={formatMoney(group.gross)} />
              <Value label="Lucro" value={formatMoney(group.profit)} />
              {hasRates && <Value label="Lucro por km" value={formatRate(group.profitPerKm)} />}
              {hasRates && <Value label="Lucro por hora" value={formatRate(group.profitPerHour)} />}
            </dd>
          </div>
        ))}
      </dl>
      {hasSplitDays && (
        <p className="text-sm text-muted">
          Nos dias com os dois apps, a gasolina foi dividida conforme o valor de cada um.
          {hasRates && " Lucro por km e por hora usam só os dias de um app."}
        </p>
      )}
    </section>
  );
}

type Rated = { gross: number; profitPerKm: number | null };

function headline(uber: Rated, other: Rated) {
  if (uber.profitPerKm !== null && other.profitPerKm !== null) {
    const difference = formatMoney(Math.abs(uber.profitPerKm - other.profitPerKm));
    if (difference === formatMoney(0)) return "Uber e 99 renderam o mesmo por km.";
    return `${uber.profitPerKm > other.profitPerKm ? "Uber" : "99"} rendeu ${difference} a mais por km.`;
  }
  const difference = formatMoney(Math.abs(uber.gross - other.gross));
  if (difference === formatMoney(0)) return "Uber e 99 faturaram o mesmo.";
  return `${uber.gross > other.gross ? "Uber" : "99"} faturou ${difference} a mais.`;
}

function Value({ label, value }: { label: string; value: string }) {
  return (
    <span>
      <span className="block text-sm text-muted">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </span>
  );
}
