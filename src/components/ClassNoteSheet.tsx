import { useEffect, useState } from "react";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { NOTE_MAX_LENGTH } from "@/lib/classNotes";

export interface NoteTarget {
  key: string;
  title: string;
  subtitle: string;
  text: string;
}

const QUICK_TAGS = ["Quiz", "Test", "Homework due", "Bring laptop"];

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

  return (
    <Drawer open={!!target} onOpenChange={(open) => !open && onClose()} shouldScaleBackground={false}>
      <DrawerContent className="surface-sheet mx-auto max-w-lg">
        <div className="px-5 pb-6 pt-3">
          <DrawerTitle className="font-serif text-xl font-normal">{target?.title}</DrawerTitle>
          <DrawerDescription className="mt-0.5 text-xs">{target?.subtitle}</DrawerDescription>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setText((t) => (t.trim() ? `${t.trim()} · ${tag}` : tag))}
                className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-transform active:scale-[0.97]"
              >
                {tag}
              </button>
            ))}
          </div>

          <label htmlFor="class-note" className="sr-only">Note</label>
          <textarea
            id="class-note"
            value={text}
            maxLength={NOTE_MAX_LENGTH}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="Quiz on chapter 4, bring calculator…"
            className="mt-3 w-full resize-none rounded-xl border border-input bg-background px-3.5 py-3 text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="mt-1 text-right text-[10px] tabular-nums text-muted-foreground">
            {text.length}/{NOTE_MAX_LENGTH}
          </p>

          <div className="mt-3 flex gap-2">
            {target?.text && (
              <button
                type="button"
                onClick={() => save("")}
                className="rounded-xl border border-border px-4 py-3 text-sm font-semibold text-destructive transition-transform active:scale-[0.98]"
              >
                Delete
              </button>
            )}
            <button
              type="button"
              onClick={() => save(text)}
              className="surface-cta flex-1 rounded-xl py-3 text-sm font-semibold transition-transform active:scale-[0.98]"
            >
              Save note
            </button>
          </div>
          <p className="mt-3 text-center text-[11px] text-muted-foreground">Saved only on this device.</p>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
