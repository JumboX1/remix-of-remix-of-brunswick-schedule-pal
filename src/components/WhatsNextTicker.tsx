import { useState, useEffect, useMemo } from "react";
import { Check, ChevronRight } from "lucide-react";
import {
  ScheduleSlot,
  Block,
  getNextSchoolDay,
  getBlocksForDate,
  getRotationDayNumber,
} from "@/lib/schedule";

interface WhatsNextTickerProps {
  slots: ScheduleSlot[];
  blockNames: Record<Block, string>;
  blockRooms?: Record<Block, string>;
  selectedDate: Date;
  onSelectDate?: (date: Date) => void;
}

function parseTime(t: string, refDate: Date): Date {
  const [h, m] = t.split(":").map(Number);
  const hour = h < 7 ? h + 12 : h;
  const d = new Date(refDate);
  d.setHours(hour, m, 0, 0);
  return d;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function getSlotName(slot: ScheduleSlot, blockNames: Record<Block, string>): string {
  return slot.block ? (blockNames[slot.block] || `Block ${slot.block}`) : (slot.label || "");
}

export function WhatsNextTicker({ slots, blockNames, blockRooms, selectedDate, onSelectDate }: WhatsNextTickerProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const isToday = now.toDateString() === selectedDate.toDateString();

  const nextDayInfo = useMemo(() => {
    const next = getNextSchoolDay(selectedDate);
    if (!next) return null;
    return {
      date: next,
      label: next.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }),
      blocks: getBlocksForDate(next),
      dayNumber: getRotationDayNumber(next),
    };
  }, [selectedDate]);

  const tickerInfo = useMemo(() => {
    if (!isToday || slots.length === 0) return null;

    const currentMs = now.getTime();

    for (let i = 0; i < slots.length; i++) {
      const start = parseTime(slots[i].start, selectedDate);
      const end = parseTime(slots[i].end, selectedDate);

      if (currentMs < start.getTime()) {
        // Before school / between slots — show upcoming as "current" with countdown to start
        const upcomingSlot = slots[i];
        const countdownToStart = start.getTime() - currentMs;

        // Also find what comes after
        const afterSlot = slots[i + 1] ?? null;

        return {
          status: "upcoming" as const,
          currentLabel: getSlotName(upcomingSlot, blockNames),
          currentBlock: upcomingSlot.block,
          currentRoom: upcomingSlot.block ? blockRooms?.[upcomingSlot.block]?.trim() || null : null,
          timeRange: `${upcomingSlot.start} – ${upcomingSlot.end}`,
          countdown: formatCountdown(countdownToStart),
          countdownSuffix: "until start",
          progress: 0,
          startTime: upcomingSlot.start,
          nextLabel: afterSlot ? getSlotName(afterSlot, blockNames) : null,
          nextBlock: afterSlot?.block ?? null,
          nextTime: afterSlot?.start ?? null,
        };
      }

      if (currentMs >= start.getTime() && currentMs < end.getTime()) {
        const total = end.getTime() - start.getTime();
        const elapsed = currentMs - start.getTime();
        const remaining = end.getTime() - currentMs;
        const progress = Math.min(1, elapsed / total);

        const nextSlot = slots[i + 1] ?? null;

        return {
          status: "active" as const,
          currentLabel: getSlotName(slots[i], blockNames),
          currentBlock: slots[i].block,
          currentRoom: slots[i].block ? blockRooms?.[slots[i].block]?.trim() || null : null,
          timeRange: `${slots[i].start} – ${slots[i].end}`,
          countdown: formatCountdown(remaining),
          countdownSuffix: "remaining",
          progress,
          startTime: slots[i].start,
          nextLabel: nextSlot ? getSlotName(nextSlot, blockNames) : null,
          nextBlock: nextSlot?.block ?? null,
          nextTime: nextSlot?.start ?? null,
        };
      }
    }

    const lastEnd = parseTime(slots[slots.length - 1].end, selectedDate);
    if (currentMs >= lastEnd.getTime()) {
      return { status: "done" as const };
    }

    return null;
  }, [now, isToday, slots, blockNames, blockRooms, selectedDate]);

  const nextDayCard = nextDayInfo ? (
    <button
      type="button"
      onClick={() => onSelectDate?.(nextDayInfo.date)}
      disabled={!onSelectDate}
      className="surface-card mt-2 flex w-full items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-left transition-transform active:scale-[0.98]"
    >
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/70">
          Next school day
        </p>
        <p className="mt-0.5 truncate text-sm font-semibold text-foreground">{nextDayInfo.label}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <div className="text-right">
          {nextDayInfo.dayNumber && (
            <p className="text-[10px] font-medium text-muted-foreground/70">Day {nextDayInfo.dayNumber}</p>
          )}
          <p className="text-xs font-bold tracking-[0.08em] text-primary">
            {nextDayInfo.blocks.join(" · ")}
          </p>
        </div>
        {onSelectDate && <ChevronRight aria-hidden="true" className="h-4 w-4 text-muted-foreground/60" />}
      </div>
    </button>
  ) : null;

  if (!tickerInfo) {
    if (!isToday || slots.length > 0) return null;
    return <div className="mx-4 mb-3">{nextDayCard}</div>;
  }

  if (tickerInfo.status === "done") {
    return (
      <div className="mx-4 mb-3">
        <div className="surface-card flex items-center gap-3 rounded-xl px-4 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10">
            <Check aria-hidden="true" className="h-4 w-4 text-accent" />
          </span>
          <p className="text-sm font-medium text-foreground">School’s done for today</p>
        </div>
        {nextDayCard}
      </div>
    );
  }

  const isActive = tickerInfo.status === "active";
  const heroSurface = isActive ? "surface-hero-active" : "surface-hero-idle";

  return (
    <div className="mx-4 mb-3">
      <div className={`rounded-xl ${heroSurface} px-4 pt-4 pb-3`}>
        {/* Current block row */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium uppercase tracking-wider opacity-65">
              {isActive ? "Now" : "Up Next"} · {tickerInfo.timeRange}
            </p>
            <p className="mt-0.5 truncate text-lg font-semibold">
              {tickerInfo.currentBlock ? `${tickerInfo.currentBlock} Block` : tickerInfo.currentLabel}
            </p>
            {((tickerInfo.currentBlock && tickerInfo.currentLabel !== `Block ${tickerInfo.currentBlock}`) || tickerInfo.currentRoom) && (
              <p className="truncate text-xs opacity-75">
                {[
                  tickerInfo.currentBlock && tickerInfo.currentLabel !== `Block ${tickerInfo.currentBlock}` ? tickerInfo.currentLabel : "",
                  tickerInfo.currentRoom ?? "",
                ].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <div className="shrink-0 text-right">
            <p className="text-2xl font-bold tabular-nums" style={{ color: "hsl(var(--hero-accent))" }}>
              {tickerInfo.countdown}
            </p>
            <p className="text-[11px] opacity-60">
              {tickerInfo.countdownSuffix}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--hero-bar-bg)" }}>
          <div
            role="progressbar"
            aria-label={`${tickerInfo.currentLabel} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(tickerInfo.progress * 100)}
            className="h-full rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${tickerInfo.progress * 100}%`, backgroundColor: "var(--hero-bar-fill)" }}
          />
        </div>

        {/* Up Next divider + row */}
        {tickerInfo.nextLabel && (
          <>
            <div className="mt-3 border-t" style={{ borderColor: "var(--hero-divider)" }} />
            <div className="mt-2.5 flex items-center justify-between pb-0.5">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="shrink-0 text-[10px] font-medium uppercase tracking-wider opacity-60">
                  Next
                </span>
                {tickerInfo.nextBlock && (
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded text-[9px] font-bold opacity-90"
                    style={{ backgroundColor: "var(--hero-badge-bg)" }}
                  >
                    {tickerInfo.nextBlock}
                  </span>
                )}
                <span className="truncate text-sm font-medium opacity-80">
                  {tickerInfo.nextLabel}
                </span>
              </div>
              {tickerInfo.nextTime && (
                <span className="shrink-0 text-xs tabular-nums opacity-60">
                  {tickerInfo.nextTime}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
