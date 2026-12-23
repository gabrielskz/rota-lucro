"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { sortEntries } from "@/lib/calculations";
import { createId, insertEntry, loadEntries, removeEntry, updateEntry } from "@/lib/entries";
import type { EntryValues } from "@/lib/entry-form";
import { currentMonth } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import type { DailyEntry } from "@/lib/types";
import { useToast } from "./toast";

type EntriesContextValue = {
  session: Session | null;
  status: "loading" | "ready" | "error";
  entries: DailyEntry[];
  month: string;
  monthEntries: DailyEntry[];
  setMonth: (month: string) => void;
  /** Cria um lançamento ou, com `original`, altera o existente. Retorna false se não conseguiu salvar. */
  saveEntry: (values: EntryValues, original?: DailyEntry) => Promise<boolean>;
  deleteEntry: (entry: DailyEntry) => Promise<void>;
  reload: () => void;
};

const EntriesContext = createContext<EntriesContextValue | null>(null);

export function useEntries() {
  const context = useContext(EntriesContext);
  if (!context) throw new Error("useEntries precisa estar dentro de EntriesProvider.");
  return context;
}

export function EntriesProvider({ children }: { children: React.ReactNode }) {
  const showToast = useToast();
  // undefined: o login salvo ainda está sendo verificado.
  const [session, setSession] = useState<Session | null | undefined>(supabase ? undefined : null);
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  // Guarda de quem são os dados carregados: ao trocar de conta, eles deixam de valer na hora.
  const [loaded, setLoaded] = useState<{ key: string; failed: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [chosenMonth, setMonth] = useState<string | null>(null);

  const userId = session === undefined ? undefined : (session?.user.id ?? null);
  const loadKey = `${userId}:${attempt}`;

  useEffect(() => {
    const listener = supabase?.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener?.data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId === undefined) return;
    let active = true;
    loadEntries(userId).then(
      (result) => {
        if (!active) return;
        setEntries(result.entries);
        setLoaded({ key: loadKey, failed: false });
        if (result.pending > 0) {
          showToast({ kind: "error", message: "Parte dos lançamentos ainda está só neste aparelho." });
        }
      },
      () => {
        if (!active) return;
        setEntries([]);
        setLoaded({ key: loadKey, failed: true });
      },
    );
    return () => {
      active = false;
    };
  }, [userId, loadKey, showToast]);

  const status = loaded?.key !== loadKey ? "loading" : loaded.failed ? "error" : "ready";
  const month = chosenMonth ?? currentMonth();
  const visible = useMemo(() => (status === "ready" ? entries : []), [status, entries]);
  const monthEntries = useMemo(
    () => visible.filter((entry) => entry.entry_date.startsWith(month)),
    [visible, month],
  );

  async function store(entry: DailyEntry) {
    try {
      await insertEntry(entry, userId ?? null);
    } catch {
      return false;
    }
    setEntries((current) => sortEntries([entry, ...current]));
    return true;
  }

  async function saveEntry(values: EntryValues, original?: DailyEntry) {
    if (original) {
      const entry = { ...original, ...values };
      try {
        await updateEntry(entry, userId ?? null);
      } catch {
        return false;
      }
      setEntries((current) => sortEntries(current.map((item) => (item.id === entry.id ? entry : item))));
    } else if (!(await store({ ...values, id: createId(), created_at: new Date().toISOString() }))) {
      return false;
    }
    setMonth(values.entry_date.slice(0, 7));
    showToast({ message: original ? "Alterações salvas." : "Dia salvo." });
    return true;
  }

  async function deleteEntry(entry: DailyEntry) {
    try {
      await removeEntry(entry.id, userId ?? null);
    } catch {
      showToast({ kind: "error", message: "Não foi possível excluir. Tente de novo." });
      return;
    }
    setEntries((current) => current.filter((item) => item.id !== entry.id));
    showToast({
      message: "Lançamento excluído.",
      action: {
        label: "Desfazer",
        run: async () => {
          if (!(await store(entry))) {
            showToast({ kind: "error", message: "Não foi possível recuperar o lançamento." });
          }
        },
      },
    });
  }

  return (
    <EntriesContext
      value={{
        session: session ?? null,
        status,
        entries: visible,
        month,
        monthEntries,
        setMonth,
        saveEntry,
        deleteEntry,
        reload: () => setAttempt((current) => current + 1),
      }}
    >
      {children}
    </EntriesContext>
  );
}
