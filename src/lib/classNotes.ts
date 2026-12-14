import type { Block, ScheduleSlot } from "@/lib/schedule";

export const CLASS_NOTES_KEY = "brunswick-class-notes-v1";
export const NOTE_MAX_LENGTH = 280;
export const NOTE_KEEP_DAYS = 30;

export type ClassNotes = Record<string, string>;

/** Add a whole reminder once, never exceeding the same limit as typed notes. */
export function appendNoteTag(text: string, tag: string): string {
  const clean = text.trim();
  if (clean.split(" · ").includes(tag)) return text;
  const next = clean ? `${clean} · ${tag}` : tag;
  return next.length <= NOTE_MAX_LENGTH ? next : text;
}

export function noteKey(date: Date, block: Block | "Flex" | "Advisory"): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}:${block}`;
}

/** Only classes, Flex, and Advisory accept notes; shared styling types include meetings. */
export function slotNoteKey(date: Date, slot: ScheduleSlot): string {
  if (slot.type === "class" && slot.block) return noteKey(date, slot.block);
  if (slot.type === "advisory" && (slot.label === "Flex" || slot.label === "Advisory")) {
    return noteKey(date, slot.label);
  }
  return "";
}

/** Sets or clears a note; blank text removes it and text is capped at NOTE_MAX_LENGTH. */
export function setNote(notes: ClassNotes, key: string, text: string): ClassNotes {
  const next = { ...notes };
  const clean = text.trim().slice(0, NOTE_MAX_LENGTH);
  if (clean) next[key] = clean;
  else delete next[key];
  return next;
}

/** Drops malformed entries and notes older than NOTE_KEEP_DAYS before `today`. */
export function pruneNotes(value: unknown, today: Date): ClassNotes {
  if (!value || typeof value !== "object") return {};
  const cutoff = new Date(today.getFullYear(), today.getMonth(), today.getDate() - NOTE_KEEP_DAYS);
  const out: ClassNotes = {};
  for (const [key, text] of Object.entries(value as Record<string, unknown>)) {
    const match = /^(\d{4})-(\d{2})-(\d{2}):(?:[A-G]|Flex|Advisory)$/.exec(key);
    if (!match || typeof text !== "string" || !text.trim()) continue;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (date.getFullYear() !== Number(match[1]) || date.getMonth() !== Number(match[2]) - 1 || date.getDate() !== Number(match[3])) continue;
    if (date >= cutoff) out[key] = text.trim().slice(0, NOTE_MAX_LENGTH);
  }
  return out;
}
