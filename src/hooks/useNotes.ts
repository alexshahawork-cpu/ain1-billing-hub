import { useCallback, useState } from "react";
import { persistNotes } from "../utils/storage";
import { pushCustomerNote } from "../services/shopDataService";
import type { CustomerNote } from "../types";

export function useNotes() {
  const [notes, setNotesState] = useState<CustomerNote[]>([]);

  const addNote = useCallback((note: CustomerNote) => {
    setNotesState((prev) => {
      const next = [...prev, note];
      persistNotes(next);
      return next;
    });
    // Fire-and-forget: also lands in Supabase (owner-readable only) when configured,
    // so the owner sees customer feedback from every device, not just this one.
    pushCustomerNote(note);
  }, []);

  return { notes, setNotesState, addNote };
}
