import { useMemo } from "react";
import {
  ChevronRight, CalendarDays, Mail, BookOpen, Globe, UtensilsCrossed, ArrowUpRight,
  Sun, Moon, Laptop,
} from "lucide-react";
import wickcaresIcon from "@/assets/wickcares-icon.webp";
import { getUpcomingCalendarEvents } from "@/lib/schoolCalendar";
import { ThemePreference } from "@/hooks/useTheme";

type LinkItem = {
  href: string;
  title: string;
  desc: string;
  icon: typeof Globe | string;
};

const SCHOOL_LINKS: LinkItem[] = [
  {
    href: "https://mybackpack.brunswickschool.org",
    icon: Globe,
    title: "MyBackpack",
    desc: "Grades, assignments & announcements",
  },
  {
    href: "https://my.brunswickschool.org/calendars",
    icon: CalendarDays,
    title: "School Calendar",
    desc: "Events, holidays & important dates",
  },
  {
    href: "https://my.brunswickschool.org/calendars/dining",
    icon: UtensilsCrossed,
    title: "Dining Calendar",
    desc: "Full Flik menu for every day",
  },
];

const APP_LINKS: LinkItem[] = [
  {
    href: "https://apps.apple.com/us/app/wickcares/id6744040740",
    icon: wickcaresIcon,
    title: "WickCares",
    desc: "Community service for Wick students",
  },
];

interface MorePageProps {
  onOpenEditSchedule?: () => void;
  theme?: ThemePreference;
  onSetTheme?: (theme: ThemePreference) => void;
  onJumpToDate?: (date: Date) => void;
}

function Row({ item, last }: { item: LinkItem; last: boolean }) {
  const isImage = typeof item.icon === "string";
  const Icon = item.icon as typeof Globe;
  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      className="relative flex items-center gap-3.5 px-4 py-3 transition-colors active:bg-secondary"
    >
      {isImage ? (
        <img src={item.icon as string} alt="" className="h-9 w-9 shrink-0 rounded-lg shadow-sm" />
      ) : (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-[18px] w-[18px] text-primary" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-foreground">{item.title}</span>
        <span className="block truncate text-xs text-muted-foreground">{item.desc}</span>
      </span>
      <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground/50" />
      {!last && <span className="absolute bottom-0 left-[4.25rem] right-0 h-px bg-border/70" />}
    </a>
  );
}

function Group({ title, items }: { title: string; items: LinkItem[] }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 px-1 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </h2>
      <div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm">
        {items.map((item, i) => (
          <Row key={item.href} item={item} last={i === items.length - 1} />
        ))}
      </div>
    </section>
  );
}

const THEME_OPTIONS: { value: ThemePreference; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "Auto", Icon: Laptop },
];

function formatRelativeDays(target: Date): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - today.getTime()) / 86_400_000);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return `In ${diff} days`;
}

export function MorePage({ onOpenEditSchedule, theme = "system", onSetTheme, onJumpToDate }: MorePageProps) {
  const upcomingEvents = useMemo(() => getUpcomingCalendarEvents(new Date(), 4), []);

  return (
    <div className="flex flex-1 flex-col animate-page-in">
      <header className="px-5 pb-1 pt-4">
        <h1 className="text-[28px] leading-tight">More</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">Your schedule & school links</p>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pb-28 no-scrollbar">
        {onOpenEditSchedule && (
          <button
            type="button"
            onClick={onOpenEditSchedule}
            className="mt-4 flex w-full items-center gap-3.5 rounded-xl bg-primary p-4 text-left text-primary-foreground shadow-sm transition-transform active:scale-[0.98]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/15">
              <BookOpen className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold">Edit Schedule</span>
              <span className="block text-xs text-primary-foreground/70">Class names, grade & lunch timing</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-primary-foreground/60" />
          </button>
        )}

        {onSetTheme && (
          <section className="mt-6">
            <h2 className="mb-2 px-1 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Appearance
            </h2>
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-border/70 bg-card p-1 shadow-sm">
              {THEME_OPTIONS.map(({ value, label, Icon }) => {
                const active = theme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onSetTheme(value)}
                    aria-pressed={active}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all active:scale-[0.97] ${
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {upcomingEvents.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-2 px-1 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Upcoming Dates
            </h2>
            <div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm">
              {upcomingEvents.map((evt, i) => {
                const sameDay = evt.startDate.getTime() === evt.endDate.getTime();
                const dateLabel = sameDay
                  ? evt.startDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })
                  : `${evt.startDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${evt.endDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
                return (
                  <button
                    type="button"
                    key={`${evt.reason}-${evt.startDate.toISOString()}`}
                    onClick={() => onJumpToDate?.(evt.startDate)}
                    className="relative flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors active:bg-secondary"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          evt.type === "early_dismissal" ? "bg-accent" : "bg-primary/40"
                        }`}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-foreground">{evt.reason}</span>
                        <span className="block text-xs text-muted-foreground">{dateLabel}</span>
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">
                      {formatRelativeDays(evt.startDate)}
                    </span>
                    {i < upcomingEvents.length - 1 && (
                      <span className="absolute bottom-0 left-9 right-0 h-px bg-border/70" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <Group title="School" items={SCHOOL_LINKS} />
        <Group title="Apps" items={APP_LINKS} />

        <p className="mt-4 px-1 text-[11px] leading-relaxed text-muted-foreground">
          Everything you enter stays on this device. No account, no names.
        </p>

        <footer className="mt-10 flex flex-col items-center text-center">
          <div className="flex w-36 items-center gap-3 opacity-55" aria-hidden="true">
            <span className="h-px flex-1 bg-border" />
            <span className="h-1 w-1 rounded-full bg-border" />
            <span className="h-px flex-1 bg-border" />
          </div>
          <p className="mt-3 text-[8.5px] font-semibold uppercase tracking-[0.22em] text-muted-foreground/50">
            Built &amp; maintained by
          </p>
          <p className="mt-1.5 font-serif text-[15px] leading-none text-foreground/65">
            Jack Wendell <span className="text-muted-foreground/60">'27</span>
          </p>
          <a
            href="mailto:jwendell@brunswickschool.org"
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-border/70 px-3 py-1 text-[10.5px] font-medium tracking-wide text-muted-foreground transition-colors hover:text-accent active:scale-[0.98]"
          >
            <Mail className="h-3 w-3 opacity-50" />
            jwendell@brunswickschool.org
          </a>
        </footer>
      </div>
    </div>
  );
}
