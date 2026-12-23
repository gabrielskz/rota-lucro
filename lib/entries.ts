import { sortEntries } from "./calculations";
import { supabase } from "./supabase";
import type { DailyEntry } from "./types";

const STORAGE_KEY = "rota-lucro-entries";
const PAGE_SIZE = 1000; // limite padrão de linhas por consulta no Supabase

export function readLocalEntries(): DailyEntry[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter((entry) => entry?.id && entry?.entry_date) : [];
  } catch {
    return [];
  }
}

// Sempre parte do que está gravado, e não do que está na tela, para não apagar lançamentos de outra aba.
function updateLocalEntries(update: (entries: DailyEntry[]) => DailyEntry[]) {
  const next = update(readLocalEntries());
  if (next.length > 0) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  else localStorage.removeItem(STORAGE_KEY);
}

const withoutIds = (ids: string[]) => (entries: DailyEntry[]) => entries.filter((entry) => !ids.includes(entry.id));

async function fetchRemoteEntries(userId: string) {
  const entries: DailyEntry[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase!
      .from("daily_entries")
      .select("*")
      .eq("user_id", userId)
      .order("entry_date", { ascending: false })
      .order("id")
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    entries.push(...(data as DailyEntry[]));
    if (data.length < PAGE_SIZE) return entries;
  }
}

/** Carrega os lançamentos e, com login, envia antes os que estavam só neste aparelho. */
export async function loadEntries(userId: string | null) {
  const local = readLocalEntries();
  if (!supabase || !userId) return { entries: sortEntries(local), pending: 0 };

  if (local.length > 0) {
    const { error } = await supabase
      .from("daily_entries")
      .upsert(local.map((entry) => ({ ...entry, user_id: userId })));
    if (!error) updateLocalEntries(withoutIds(local.map((entry) => entry.id)));
  }

  const remote = await fetchRemoteEntries(userId);
  const remoteIds = new Set(remote.map((entry) => entry.id));
  const pending = readLocalEntries().filter((entry) => !remoteIds.has(entry.id));
  return { entries: sortEntries([...pending, ...remote]), pending: pending.length };
}

export async function insertEntry(entry: DailyEntry, userId: string | null) {
  if (supabase && userId) {
    const { error } = await supabase.from("daily_entries").insert({ ...entry, user_id: userId });
    if (error) throw error;
  } else {
    updateLocalEntries((entries) => [entry, ...entries]);
  }
}

export async function updateEntry(entry: DailyEntry, userId: string | null) {
  if (supabase && userId) {
    const { data, error } = await supabase
      .from("daily_entries")
      .update({ ...entry, user_id: userId })
      .eq("id", entry.id)
      .eq("user_id", userId)
      .select("id");
    if (error) throw error;
    // Sem erro e sem linha: o lançamento já foi excluído em outro aparelho.
    if (data.length === 0) throw new Error("Lançamento não encontrado.");
  } else {
    updateLocalEntries((entries) => entries.map((item) => (item.id === entry.id ? entry : item)));
  }
}

export async function removeEntry(id: string, userId: string | null) {
  if (supabase && userId) {
    const { error } = await supabase.from("daily_entries").delete().eq("id", id).eq("user_id", userId);
    if (error) throw error;
  }
  updateLocalEntries(withoutIds([id]));
}

export function createId() {
  // randomUUID só existe em HTTPS ou localhost; o alternativo cobre o teste pelo IP da rede local.
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}
