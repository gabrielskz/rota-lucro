import { totalsByPlatform } from "@/lib/calculations";
import { formatMoney, formatRate, PLATFORM_LABELS } from "@/lib/format";
import type { DailyEntry } from "@/lib/types";

export function PlatformComparison({ entries }: { entries: DailyEntry[] }) {
  const groups = totalsByPlatform(entries);
  const uber = groups.find((group) => group.platform === "uber")?.profitPerKm;
  const other = groups.find((group) => group.platform === "99")?.profitPerKm;
  if (groups.every((group) => group.platform === null)) return null;

  let headline = "";
  if (uber != null && other != null) {
    const difference = formatMoney(Math.abs(uber - other));
    headline =
      difference === formatMoney(0)
        ? "Uber e 99 renderam o mesmo por km."
        : `${uber > other ? "Uber" : "99"} rendeu ${difference} a mais por km.`;
  }

  return (
    <section className="panel mt-3 px-5 pt-5 pb-1 sm:px-6">
      <h2 className="text-lg font-semibold">Uber e 99</h2>
      {headline && <p className="mt-1 text-muted">{headline}</p>}
      <table className="mt-2 w-full text-sm tabular-nums min-[360px]:text-base">
        <thead>
          <tr className="border-b border-line text-right text-sm text-muted [&>th]:py-2.5 [&>th]:font-medium">
            <th className="text-left">App</th>
            <th>Lucro</th>
            <th>Por km</th>
            <th>Por hora</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {groups.map((group) => (
            <tr key={group.platform} className="text-right [&>td]:py-3 [&>td]:pl-2">
              <th scope="row" className="text-left font-medium">
                {group.platform ? PLATFORM_LABELS[group.platform] : "Juntos"}
              </th>
              <td>{formatMoney(group.profit)}</td>
              <td>{formatRate(group.profitPerKm)}</td>
              <td>{formatRate(group.profitPerHour)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
