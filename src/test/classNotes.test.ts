import { describe, it, expect } from "vitest";
import { noteKey, slotNoteKey, pruneNotes, setNote, NOTE_MAX_LENGTH } from "@/lib/classNotes";

describe("class notes", () => {
  it("keys notes by date and block", () => {
    expect(noteKey(new Date(2026, 11, 9), "C")).toBe("2026-12-09:C");
  });
  it.each(["Flex", "Advisory"] as const)("allows a date-specific note for %s", (label) => {
    const date = new Date(2026, 11, 14);
    const key = slotNoteKey(date, { label, type: "advisory", start: "7:45", end: "8:00" });
    expect(key).toBe(`2026-12-14:${label}`);
    expect(pruneNotes(setNote({}, key, "Meet with teacher"), date)).toEqual({ [key]: "Meet with teacher" });
    expect(slotNoteKey(new Date(2026, 11, 15), { label, type: "advisory", start: "7:45", end: "8:00" })).not.toBe(key);
  });
  it.each([
    { label: "Morning Meeting", type: "advisory" as const },
    { label: "1-on-1 Advisee Meetings", type: "advisory" as const },
    { label: "Assembly", type: "assembly" as const },
    { label: "Lunch", type: "lunch" as const },
    { label: "Special Program", type: "advisory" as const },
  ])("does not allow notes for $label", (slot) => {
    expect(slotNoteKey(new Date(2026, 11, 14), { ...slot, start: "7:45", end: "8:00" })).toBe("");
  });
  it("preserves existing class keys and prunes expired session notes", () => {
    const date = new Date(2026, 11, 14);
    expect(slotNoteKey(date, { label: "Math", type: "class", block: "A", start: "8:10", end: "9:10" })).toBe("2026-12-14:A");
    expect(pruneNotes({ "2026-11-13:Flex": "old", "2026-12-14:Assembly": "invalid" }, date)).toEqual({});
  });
  it("removes a note when cleared", () => {
    expect(setNote({ "2026-12-09:C": "Quiz" }, "2026-12-09:C", "  ")).toEqual({});
  });
  it("caps note length", () => {
    expect(setNote({}, "k", "x".repeat(500)).k).toHaveLength(NOTE_MAX_LENGTH);
  });
  it("drops notes older than 30 days and malformed entries", () => {
    const today = new Date(2026, 11, 13);
    const result = pruneNotes(
      { "2026-11-13:A": "keep", "2026-11-12:A": "old", bad: "x", "2026-12-14:B": 5 },
      today,
    );
    expect(result).toEqual({ "2026-11-13:A": "keep" });
  });
});
