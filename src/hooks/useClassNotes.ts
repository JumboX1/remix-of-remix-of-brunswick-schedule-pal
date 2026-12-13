import { useCallback, useEffect, useState } from "react";
import { CLASS_NOTES_KEY, ClassNotes, pruneNotes, setNote } from "@/lib/classNotes";

export function useClassNotes() {
  const [notes, setNotes] = useState<ClassNotes>(() => {
    try {
      const raw = localStorage.getItem(CLASS_NOTES_KEY);
      return raw ? pruneNotes(JSON.parse(raw), new Date()) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CLASS_NOTES_KEY, JSON.stringify(notes));
    } catch {
      /* storage full or blocked */
    }
  }, [notes]);

  const saveNote = useCallback((key: string, text: string) => {
    setNotes((prev) => setNote(prev, key, text));
  }, []);

  return { notes, saveNote };
}
