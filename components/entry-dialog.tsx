"use client";

import type { DailyEntry } from "@/lib/types";
import { Dialog } from "./dialog";
import { useEntries } from "./entries-provider";
import { EntryForm } from "./entry-form";

export function EntryDialog({ entry, onClose }: { entry: DailyEntry; onClose: () => void }) {
  const { deleteEntry } = useEntries();

  return (
    <Dialog title="Editar lançamento" onClose={onClose}>
      <EntryForm entry={entry} onSaved={onClose} />
      <button
        type="button"
        onClick={() => {
          onClose();
          void deleteEntry(entry);
        }}
        className="mt-2 min-h-11 w-full font-medium text-danger"
      >
        Excluir lançamento
      </button>
    </Dialog>
  );
}
