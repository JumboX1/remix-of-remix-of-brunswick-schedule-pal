import { useEffect, useRef, useState } from "react";
import { X, RotateCcw, ChevronDown } from "lucide-react";
import { BLOCKS, Block, ClassType } from "@/lib/schedule";
import { UserScheduleData, LunchOverride } from "@/hooks/useUserData";
import { useDialogBehavior } from "@/hooks/useDialogBehavior";

interface EditScheduleSheetProps {
  open: boolean;
  onClose: () => void;
  data: UserScheduleData;
  onUpdateBlockName: (block: Block, name: string) => void;
  onUpdateBlockRoom: (block: Block, room: string) => void;
  onSetClassType: (type: ClassType) => void;
  onSetBlockLunchOverride: (block: Block, override: LunchOverride) => void;
  onReset: () => void;
}

export function EditScheduleSheet({
  open,
  onClose,
  data,
  onUpdateBlockName,
  onUpdateBlockRoom,
  onSetClassType,
  onSetBlockLunchOverride,
  onReset,
}: EditScheduleSheetProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [overridesOpen, setOverridesOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogBehavior(open, onClose, dialogRef, closeButtonRef);

  useEffect(() => {
    if (open) setConfirmReset(false);
  }, [open]);

  if (!open) return null;

  const customOverrideCount = BLOCKS.filter(
    (b) => (data.blockLunchOverrides?.[b] ?? "default") !== "default"
  ).length;

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      {/* Backdrop */}
      <div aria-hidden="true" className="sheet-scrim absolute inset-0 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-schedule-title"
        tabIndex={-1}
        className="surface-sheet relative mx-auto mt-auto flex max-h-[88dvh] w-full max-w-lg flex-col overscroll-contain rounded-t-3xl bg-card shadow-2xl safe-bottom animate-in slide-in-from-bottom duration-300"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-border" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3">
          <h2 id="edit-schedule-title" className="text-xl">My Schedule</h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close edit schedule"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary transition-colors hover:bg-border/70 active:bg-border"
          >
            <X className="h-4 w-4 text-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 pb-8 no-scrollbar">
          {/* Class Type Toggle */}
          <div className="mb-5">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Grade &amp; Default Lunch
            </label>
            <div className="flex rounded-2xl bg-secondary p-1 dark:border dark:border-border/60 dark:bg-background/70">
              {(["underclassman", "upperclassman"] as ClassType[]).map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => onSetClassType(type)}
                  aria-pressed={data.classType === type}
                  className={`flex-1 rounded-xl px-3 py-2 text-center transition-all ${
                    data.classType === type
                      ? "surface-segment-active"
                      : "text-muted-foreground"
                  }`}
                >
                  <span className="block text-sm font-semibold">
                    {type === "underclassman" ? "Underclassman" : "Upperclassman"}
                  </span>
                  <span className="block text-[10px] opacity-70">
                    {type === "underclassman" ? "Grades 9–10 · 1st lunch" : "Grades 11–12 · 2nd lunch"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Block Names */}
          <div className="mb-5">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Your Classes
            </label>
            <p className="mb-3 text-xs text-muted-foreground/70">
              Add your class name and optional room number
            </p>
            <div className="space-y-2">
              {BLOCKS.map((block) => (
                <div key={block} className="flex items-center gap-2">
                  <div className="surface-block-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold">
                    {block}
                  </div>
                  <input
                    type="text"
                    value={data.blockNames[block] ?? ""}
                    onChange={(e) => onUpdateBlockName(block, e.target.value)}
                    onFocus={(e) => {
                      const el = e.currentTarget;
                      window.setTimeout(
                        () => el.scrollIntoView({ block: "center", behavior: "smooth" }),
                        300
                      );
                    }}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                    }}
                    placeholder={`Block ${block}`}
                    maxLength={60}
                    aria-label={`Block ${block} class name`}
                    className="w-full min-w-0 flex-1 rounded-xl border border-border bg-background px-3.5 py-2.5 text-base outline-none transition-colors placeholder:text-muted-foreground/40 focus:border-accent"
                  />
                  <input
                    type="text"
                    value={data.blockRooms?.[block] ?? ""}
                    onChange={(e) => onUpdateBlockRoom(block, e.target.value)}
                    onFocus={(e) => {
                      const el = e.currentTarget;
                      window.setTimeout(
                        () => el.scrollIntoView({ block: "center", behavior: "smooth" }),
                        300
                      );
                    }}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                    }}
                    placeholder="Room"
                    maxLength={20}
                    aria-label={`Block ${block} room`}
                    className="w-[5.25rem] shrink-0 rounded-xl border border-border bg-background px-2.5 py-2.5 text-base outline-none transition-colors placeholder:text-muted-foreground/40 focus:border-accent"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Per-Block Lunch Overrides */}
          <div className="mb-5 rounded-2xl border border-border/70 bg-secondary/35">
            <button
              type="button"
              onClick={() => setOverridesOpen((v) => !v)}
              aria-expanded={overridesOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
            >
              <div className="min-w-0">
                <span className="block text-xs font-semibold text-foreground">Lunch Timing by Block</span>
                <span className="block text-[11px] text-muted-foreground">
                  {customOverrideCount === 0
                    ? "Using default for all blocks"
                    : `${customOverrideCount} block${customOverrideCount === 1 ? "" : "s"} customized`}
                </span>
              </div>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                  overridesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {overridesOpen && (
              <div className="border-t border-border/60 px-4 pb-4 pt-3">
                <p className="mb-3 text-xs text-muted-foreground/80">
                  Override lunch timing for specific blocks when they fall before lunch.
                </p>
                <div className="space-y-2">
                  {BLOCKS.map((block) => {
                    const override = data.blockLunchOverrides?.[block] ?? "default";
                    const blockName = data.blockNames[block];
                    return (
                      <div key={block} className="flex items-center gap-2.5">
                        <div className="surface-block-badge flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold">
                          {block}
                        </div>
                        <div className="flex-1 min-w-0">
                          {blockName && (
                            <p className="mb-1 truncate text-xs text-muted-foreground">{blockName}</p>
                          )}
                          <div className="flex rounded-xl bg-secondary p-0.5 dark:border dark:border-border/60 dark:bg-background/70">
                            {(["default", "underclassman", "upperclassman"] as LunchOverride[]).map((opt) => (
                              <button
                                type="button"
                                key={opt}
                                onClick={() => onSetBlockLunchOverride(block, opt)}
                                aria-pressed={override === opt}
                                aria-label={`${block} block lunch: ${opt === "default" ? "Default" : opt === "underclassman" ? "First lunch" : "Second lunch"}`}
                                className={`flex min-h-9 flex-1 items-center justify-center rounded-lg px-2 py-1.5 text-[11px] font-medium transition-all ${
                                  override === opt
                                    ? "surface-segment-active"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {opt === "default"
                                  ? "Default"
                                  : opt === "underclassman"
                                  ? "1st"
                                  : "2nd"}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Reset */}
          <div className="pt-1">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm text-muted-foreground transition-colors active:bg-secondary"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Schedule
              </button>
            ) : (
              <div>
                <p className="mb-2.5 text-center text-xs leading-relaxed text-muted-foreground">
                  This clears class names, rooms, grade and lunch timing overrides.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setConfirmReset(false);
                      onClose();
                    }}
                    className="min-h-12 flex-1 rounded-xl bg-destructive px-4 py-3 text-sm font-medium text-destructive-foreground transition-opacity hover:opacity-90"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-12 flex-1 rounded-xl border border-border px-4 py-3 text-sm transition-colors hover:bg-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
