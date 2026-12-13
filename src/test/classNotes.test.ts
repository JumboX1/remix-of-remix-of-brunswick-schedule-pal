import { describe, it, expect } from "vitest";
import { noteKey, pruneNotes, setNote, NOTE_MAX_LENGTH } from "@/lib/classNotes";

describe("class notes", () => {
  it("keys notes by date and block", () => {
    expect(noteKey(new Date(2026, 11, 9), "C")).toBe("2026-12-09:C");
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
