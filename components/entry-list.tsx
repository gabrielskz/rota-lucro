import { formatDay, formatDuration, formatFuelPrice, formatMoney, formatNumber, platformLabel, splitLabel } from "@/lib/format";
import type { DailyEntry } from "@/lib/types";
import { PencilIcon } from "./icons";

const profitClass = (entry: DailyEntry) => (entry.net_profit < 0 ? "text-danger" : "text-profit");

export function EntryList({ entries, onEdit }: { entries: DailyEntry[]; onEdit?: (entry: DailyEntry) => void }) {
  return (
    <ul className="divide-y divide-line">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-center gap-3 py-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-medium">
                {formatDay(entry.entry_date)}
                {platformLabel(entry) && <span className="text-muted"> · {platformLabel(entry)}</span>}
              </p>
              <p className={`text-lg font-semibold tabular-nums ${profitClass(entry)}`}>{formatMoney(entry.net_profit)}</p>
            </div>
            {splitLabel(entry) && <p className="mt-0.5 text-sm text-muted">{splitLabel(entry)}</p>}
            <p className="mt-0.5 text-sm text-muted">
              {formatMoney(entry.gross_revenue)} − {formatMoney(entry.fuel_cost)} de gasolina
            </p>
            <p className="text-sm text-muted">
              {formatNumber(entry.kilometers)} km
              {entry.worked_minutes ? ` · ${formatDuration(entry.worked_minutes)}` : ""} · {formatNumber(entry.fuel_efficiency)} km/L ·{" "}
              {formatFuelPrice(entry.fuel_price)}/L
            </p>
          </div>
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(entry)}
              aria-label={`Editar lançamento de ${formatDay(entry.entry_date)}`}
              className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-sunken hover:text-ink"
            >
              <PencilIcon className="h-5 w-5" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function EntryTable({ entries }: { entries: DailyEntry[] }) {
  return (
    <table className="w-full tabular-nums">
      <thead>
        <tr className="border-b border-line text-right text-sm text-muted [&>th]:py-3 [&>th]:font-medium">
          <th className="text-left">Data</th>
          <th className="text-left">App</th>
          <th>Distância</th>
          <th>Tempo</th>
          <th>Média</th>
          <th>Preço/L</th>
          <th>Faturamento</th>
          <th>Gasolina</th>
          <th>Lucro</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {entries.map((entry) => (
          <tr key={entry.id} className="text-right [&>td]:py-3">
            <td className="text-left font-medium">{formatDay(entry.entry_date)}</td>
            <td className="text-left">{platformLabel(entry) ?? "—"}</td>
            <td>{formatNumber(entry.kilometers)} km</td>
            <td>{entry.worked_minutes ? formatDuration(entry.worked_minutes) : "—"}</td>
            <td>{formatNumber(entry.fuel_efficiency)} km/L</td>
            <td>{formatFuelPrice(entry.fuel_price)}</td>
            <td>
              {formatMoney(entry.gross_revenue)}
              {splitLabel(entry) && <span className="block text-sm text-muted">{splitLabel(entry)}</span>}
            </td>
            <td>{formatMoney(entry.fuel_cost)}</td>
            <td className={`font-semibold ${profitClass(entry)}`}>{formatMoney(entry.net_profit)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
