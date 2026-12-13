import { useMemo } from "react";
import { getBlocksForDate } from "@/lib/schedule";
import { getSchoolDayInfo } from "@/lib/schoolCalendar";

interface WeekBarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export function WeekBar({ selectedDate, onSelectDate }: WeekBarProps) {
  const weekDates = useMemo(() => {
    const d = new Date(selectedDate);
    const day = d.getDay();
    const monday = new Date(d);
    // On weekends, show the upcoming week (the Monday ahead), not the week that just ended
    monday.setDate(d.getDate() - ((day + 6) % 7) + (day === 0 || day === 6 ? 7 : 0));
    return Array.from({ length: 5 }, (_, i) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      return date;
    });
  }, [selectedDate]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="flex items-stretch gap-1.5">
      {weekDates.map((date, i) => {
        const blocks = getBlocksForDate(date);
        const isSelected = date.toDateString() === selectedDate.toDateString();
        const isToday = date.toDateString() === today.toDateString();
        const info = getSchoolDayInfo(date);
        const noSchool = info && info.type !== "early_dismissal";
        const isEarlyDismissal = info?.type === "early_dismissal";

        return (
          <button
            type="button"
            key={i}
            onClick={() => onSelectDate(date)}
            aria-pressed={isSelected}
            aria-label={`${date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}${isToday ? ", today" : ""}`}
            className={`
              relative flex min-w-0 flex-1 flex-col items-center rounded-2xl py-2.5 transition-all active:scale-[0.96]
              ${isSelected && isToday
                ? "surface-pill-today"
                : isSelected
                  ? noSchool
                    ? "bg-muted text-foreground ring-2 ring-border"
                    : "surface-pill-selected shadow-lg shadow-primary/15"
                  : isToday
                    ? "bg-accent/12 ring-2 ring-accent"
                    : "hover:bg-secondary active:bg-secondary"
              }
            `}
          >
            {/* Today label replaces day name */}
            <span className={`text-[11px] font-semibold tracking-wide ${
              isSelected && isToday
                ? "opacity-80 dark:text-accent dark:opacity-100"
                : isSelected
                  ? "opacity-80"
                  : isToday
                    ? "text-accent font-bold"
                    : "text-muted-foreground"
            }`}>
              {isToday ? "Today" : DAY_LABELS[i]}
            </span>

            {/* Date number */}
            <span className={`mt-1 text-lg font-bold leading-none ${
              isSelected
                ? ""
                : isToday
                  ? "text-accent"
                  : noSchool
                    ? "text-muted-foreground/40"
                    : "text-foreground"
            }`}>
              {date.getDate()}
            </span>

            {/* Block letters or OFF indicator */}
            {blocks.length > 0 ? (
              <span className={`mt-1.5 max-w-full truncate px-0.5 text-[9px] font-bold tracking-[0.04em] leading-none ${
                isSelected ? "opacity-70" : "text-muted-foreground/70"
              }`}>
                {blocks.join("·")}
              </span>
            ) : noSchool ? (
              <span className={`mt-1.5 text-[9px] font-bold leading-none ${
                isSelected ? "opacity-60" : "text-muted-foreground/40"
              }`}>
                OFF
              </span>
            ) : (
              <span className="mt-1.5 text-[9px] leading-none opacity-0">·</span>
            )}

            {isEarlyDismissal && (
              <span
                aria-hidden="true"
                className={`absolute right-2 top-2 h-1.5 w-1.5 rounded-full ${
                  isSelected ? "bg-current opacity-80" : "bg-accent"
                }`}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
