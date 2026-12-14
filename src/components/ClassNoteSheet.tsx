import { useEffect, useState } from "react";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { appendNoteTag, NOTE_MAX_LENGTH } from "@/lib/classNotes";

export interface NoteTarget {
  key: string;
  title: string;
  subtitle: string;
  text: string;
  noteType?: "class" | "session";
}

const QUICK_TAGS = ["Quiz", "Test", "Homework due", "Bring laptop"];
const SESSION_TAGS = ["Make up test", "Meet with teacher", "Extra help", "Bring laptop"];

export function ClassNoteSheet({
  target,
  onClose,
  onSave,
}: {
  target: NoteTarget | null;
  onClose: () => void;
  onSave: (key: string, text: string) => void;
}) {
  const [text, setText] = useState("");
  useEffect(() => setText(target?.text ?? ""), [target]);

  const save = (value: string) => {
    if (target) onSave(target.key, value);
    onClose();
  };
  const unchanged = text.trim() === (target?.text ?? "");
  const isSession = target?.noteType === "session";

  return (
    <Drawer open={!!target} onOpenChange={(open) => !open && onClose()} shouldScaleBackground={false}>
      <DrawerContent className="surface-sheet mx-auto max-w-lg">
        <div className="px-5 pb-6 pt-3">
          <DrawerTitle className="font-serif text-xl font-normal">{target?.title}</DrawerTitle>
          <DrawerDescription className="mt-0.5 text-xs">{target?.subtitle}</DrawerDescription>

          <p className="mt-3 text-xs text-muted-foreground">
            {isSession ? "Plan this period—not a recurring reminder." : "A reminder for this class on this date."}
          </p>
          <p className="mt-4 text-[11px] font-medium text-muted-foreground">Quick reminders</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(isSession ? SESSION_TAGS : QUICK_TAGS).map((tag) => {
              const added = text.trim().split(" · ").includes(tag);
              const cannotAdd = appendNoteTag(text, tag) === text;
              return (
              <button
                key={tag}
                type="button"
                disabled={cannotAdd}
                onClick={() => setText((current) => appendNoteTag(current, tag))}
                className={`min-h-10 rounded-full border px-3.5 text-xs font-medium transition-all hover:bg-secondary hover:text-foreground active:scale-[0.97] disabled:active:scale-100 ${added ? "border-accent/30 bg-accent/10 text-accent" : "border-border text-muted-foreground disabled:opacity-45"}`}
              >
                {tag}
              </button>
              );
            })}
          </div>

          <label htmlFor="class-note" className="sr-only">Note</label>
          <textarea
            id="class-note"
            value={text}
            maxLength={NOTE_MAX_LENGTH}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder={isSession ? "Which test or teacher? Add details…" : "Quiz on chapter 4, bring calculator…"}
            className="mt-3 w-full resize-none rounded-xl border border-input bg-background px-3.5 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-accent"
          />
          <p className="mt-1 text-right text-[10px] tabular-nums text-muted-foreground">
            {text.length}/{NOTE_MAX_LENGTH}
          </p>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-12 rounded-xl border border-border px-4 py-3 text-sm font-semibold transition-all hover:bg-secondary active:scale-[0.98]"
            >
              Cancel
            </button>
            {target?.text && (
              <button
                type="button"
                onClick={() => save("")}
                className="min-h-12 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-destructive transition-all hover:bg-destructive/5 active:scale-[0.98]"
              >
                Delete
              </button>
            )}
            <button
              type="button"
              onClick={() => save(text)}
              disabled={unchanged}
              className="surface-cta min-h-12 flex-1 rounded-xl py-3 text-sm font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100"
            >
              Save note
            </button>
          </div>
          <p className="mt-3 text-center text-[11px] text-muted-foreground">Tap Save note to keep changes. Saved only on this device.</p>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
