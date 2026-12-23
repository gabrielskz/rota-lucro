"use client";

import { useEntries } from "./entries-provider";

/** Cobre os estados em que não há números para mostrar: carregando, erro e mês vazio. */
export function MonthContent({ emptyHint, children }: { emptyHint: string; children: React.ReactNode }) {
  const { status, monthEntries, reload } = useEntries();

  if (status === "loading") return <Notice title="Carregando seus números…" />;
  if (status === "error") {
    return (
      <Notice title="Não foi possível carregar seus lançamentos" hint="Eles continuam salvos na sua conta. Verifique a internet.">
        <button type="button" onClick={reload} className="button button-quiet mt-4">
          Tentar de novo
        </button>
      </Notice>
    );
  }
  if (monthEntries.length === 0) return <Notice title="Nenhum dia registrado neste mês" hint={emptyHint} />;
  return children;
}

function Notice({ title, hint, children }: { title: string; hint?: string; children?: React.ReactNode }) {
  return (
    <div role="status" className="panel px-6 py-16 text-center">
      <p className="text-lg font-medium">{title}</p>
      {hint && <p className="mt-1 text-muted">{hint}</p>}
      {children}
    </div>
  );
}
