import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import {
  CalendarDays, ChevronLeft, ChevronRight, Clock, ExternalLink, Leaf, Loader2, RefreshCw,
  School, ClipboardList, WifiOff,
  type LucideIcon,
} from "lucide-react";
import { getSchoolDayInfo, isSchoolDay, saveCalendarSnapshot } from "@/lib/schoolCalendar";
import { Block, ClassType, getDaySchedule } from "@/lib/schedule";
import { fetchLiveLunch, parseLunchEvents } from "@/lib/lunchData";
import { Button } from "@/components/ui/button";
import { categorizeLunchItem, getLunchIcon } from "@/lib/lunchMenu";

const CACHE_KEY = "brunswick-lunch-cache-v2";
const DINING_URL = "https://my.brunswickschool.org/calendars/dining";

function toKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

/** Today on weekdays; the upcoming Monday on weekends. */
function defaultDate(): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  while (isWeekend(d)) d.setDate(d.getDate() + 1);
  return d;
}

function mondayOf(d: Date): Date {
  const m = new Date(d);
  m.setHours(12, 0, 0, 0);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}

type MenuMap = Record<string, string[]>;

function MenuItemRow({ item }: { item: string }) {
  const Icon = getLunchIcon(item);
  return (
    <li className="surface-card flex items-center gap-3.5 rounded-xl px-4 py-3 transition-transform active:scale-[0.98]">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10">
        <Icon aria-hidden="true" className="h-4 w-4 text-accent" />
      </span>
      <span className="text-[14px] font-medium leading-snug">{item}</span>
    </li>
  );
}

function MenuSection({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="mb-2 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{title}</h2>
      <ul className="space-y-1.5">
        {items.map((item, i) => <MenuItemRow key={`${item}-${i}`} item={item} />)}
      </ul>
    </section>
  );
}

function EmptyState({ icon: Icon, title, body }: { icon: LucideIcon; title: string; body: string }) {
  return (
    <div className="surface-card mt-2 rounded-xl p-8 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-secondary">
        <Icon aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
      </span>
      <p className="mt-3 text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}

interface LunchMenuProps {
  initialDate?: Date | null;
  classType?: ClassType;
  blockLunchOverrides?: Record<Block, string>;
}

function clampToWeekday(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(12, 0, 0, 0);
  while (isWeekend(copy)) copy.setDate(copy.getDate() + 1);
  return copy;
}

export function LunchMenu({ initialDate, classType = "underclassman", blockLunchOverrides }: LunchMenuProps = {}) {
  const [menuData, setMenuData] = useState<MenuMap>({});
  const [closedDates, setClosedDates] = useState<Set<string>>(new Set());
  const [selectedDate, setSelectedDate] = useState<Date>(() =>
    initialDate ? clampToWeekday(initialDate) : defaultDate()
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(() => !navigator.onLine);
  const [savedMenu, setSavedMenu] = useState(false);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (initialDate) setSelectedDate(clampToWeekday(initialDate));
  }, [initialDate]);

  const applyEvents = useCallback((events: Array<{ date: string; items: string[] }>) => {
    const map: MenuMap = {};
    const closed = new Set<string>();
    for (const evt of events ?? []) {
      if (!evt?.date || !Array.isArray(evt.items)) continue;
      const isClosed = evt.items.length === 1 && evt.items[0].toUpperCase().includes("CLOSED");
      if (isClosed) closed.add(evt.date);
      else if (evt.items.length > 0) map[evt.date] = evt.items;
    }
    setMenuData(map);
    setClosedDates(closed);
  }, []);

  const fetchMenu = useCallback(async () => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setError(null);
    let hadCache = false;
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        applyEvents(parseLunchEvents(JSON.parse(cached)));
        hadCache = true;
        setLoading(false);
      }
    } catch { /* ignore bad cache */ }
    if (!hadCache) setLoading(true);
    if (!navigator.onLine) {
      setOffline(true);
      setSavedMenu(hadCache);
      setLoading(false);
      setRefreshing(false);
      if (!hadCache) setError("Connect to the internet to view lunch menus.");
      return;
    }
    setOffline(false);
    setRefreshing(true);
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const { menu, calendar } = await fetchLiveLunch(controller.signal);
      if (calendar.data && !calendar.error) saveCalendarSnapshot(calendar.data);
      const { data, error: fnError } = menu;
      if (fnError) throw fnError;
      const events = parseLunchEvents(data?.events);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(events)); } catch { /* storage full */ }
      applyEvents(events);
      setSavedMenu(false);
    } catch (e) {
      if (requestRef.current !== controller) return;
      setSavedMenu(hadCache);
      if (!hadCache) setError(navigator.onLine ? "Couldn't load the menu. Check your connection and try again." : "Connect to the internet to view lunch menus.");
    } finally {
      window.clearTimeout(timeout);
      if (requestRef.current === controller) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [applyEvents]);

  useEffect(() => {
    void fetchMenu();
    const onOnline = () => { setOffline(false); void fetchMenu(); };
    const onOffline = () => {
      setOffline(true);
      requestRef.current?.abort();
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [fetchMenu]);

  // Step by school weekday, skipping Saturdays & Sundays
  const step = useCallback((delta: number) => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      do next.setDate(next.getDate() + delta); while (isWeekend(next));
      return next;
    });
    navigator.vibrate?.(8);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step]);

  const dateKey = toKey(selectedDate);
  const items = menuData[dateKey];
  const todayKey = toKey(defaultDate());
  const isDefault = dateKey === todayKey;
  const realToday = toKey(new Date()) === dateKey;

  const week = useMemo(() => {
    const mon = mondayOf(selectedDate);
    return Array.from({ length: 5 }, (_, i) => {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      return d;
    });
  }, [selectedDate]);

  const categorized = useMemo(() => {
    if (!items) return null;
    const groups = { main: [] as string[], side: [] as string[], salad: [] as string[], other: [] as string[] };
    for (const item of items) groups[categorizeLunchItem(item)].push(item);
    const hasCategories = groups.main.length + groups.side.length + groups.salad.length > 0;
    return { ...groups, hasCategories };
  }, [items]);

  const weekHasAnyMenu = week.some((d) => menuData[toKey(d)]);

  const lunchSlot = useMemo(() => {
    if (!isSchoolDay(selectedDate)) return null;
    const daySlots = getDaySchedule(selectedDate, classType, blockLunchOverrides);
    return daySlots.find((s) => s.type === "lunch") ?? null;
  }, [selectedDate, classType, blockLunchOverrides]);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    setTouchStart({ x: t.clientX, y: t.clientY });
  }, []);

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!touchStart) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStart.x;
      const dy = t.clientY - touchStart.y;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        step(dx < 0 ? 1 : -1);
      }
      setTouchStart(null);
    },
    [touchStart, step]
  );

  function renderEmpty() {
    const info = getSchoolDayInfo(selectedDate);
    if (closedDates.has(dateKey) || !isSchoolDay(selectedDate)) {
      return <EmptyState icon={School} title="No school" body={info?.reason ? `${info.reason} — no lunch served.` : "School is closed — no lunch served."} />;
    }
    if (!weekHasAnyMenu) {
      return <EmptyState icon={ClipboardList} title="Menu not posted yet" body="Brunswick has not posted lunch listings for this week yet." />;
    }
    return <EmptyState icon={ClipboardList} title="No menu listed" body="Brunswick hasn't posted a menu for this day." />;
  }

  return (
    <div role="main" className="flex flex-1 flex-col animate-page-in">
      <header className="flex items-end justify-between px-5 pb-1 pt-4">
        <div>
          <h1 className="text-[28px] leading-tight">Lunch</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Upper School · Flik Dining</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          type="button"
          onClick={fetchMenu}
          disabled={refreshing}
          aria-label="Refresh menu"
          className="mb-1 flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-all hover:bg-secondary active:scale-[0.92] active:bg-secondary"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
        </Button>
      </header>

      {/* Week strip */}
      <div className="px-4 pt-2">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => step(-5)} aria-label="Previous week"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-secondary active:bg-secondary">
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
          </button>
          <div className="grid min-w-0 flex-1 grid-cols-5 gap-1.5">
            {week.map((d) => {
              const k = toKey(d);
              const selected = k === dateKey;
              const has = !!menuData[k];
              const off = closedDates.has(k) || !isSchoolDay(d);
              const isNow = k === toKey(new Date());
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => { setSelectedDate(d); navigator.vibrate?.(8); }}
                  aria-label={d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                  aria-pressed={selected}
                  className={`flex min-w-0 flex-col items-center rounded-xl py-2 transition-all active:scale-[0.96] ${
                    selected ? (isNow ? "surface-pill-today" : "surface-pill-selected") : "surface-card"
                  } ${off && !selected ? "opacity-40" : ""}`}
                >
                  <span className={`text-[10px] font-semibold uppercase tracking-wider ${selected ? "opacity-70" : "text-muted-foreground"}`}>
                    {d.toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
                  <span className={`text-base font-semibold leading-tight ${isNow && !selected ? "text-accent" : ""}`}>{d.getDate()}</span>
                  <span className={`mt-0.5 h-1 w-1 rounded-full ${has ? (selected ? "bg-current opacity-85" : "bg-accent") : "bg-transparent"}`} />
                </button>
              );
            })}
          </div>
          <button type="button" onClick={() => step(5)} aria-label="Next week"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-secondary active:bg-secondary">
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight">
              {selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
              {realToday && <span className="ml-2 text-[10px] font-bold tracking-widest text-accent">TODAY</span>}
            </p>
            {lunchSlot && (
              <p className="mt-0.5 flex items-center gap-1 text-[11px] tabular-nums text-muted-foreground">
                <Clock aria-hidden="true" className="h-3 w-3" />
                Your lunch: {lunchSlot.start} – {lunchSlot.end}
              </p>
            )}
          </div>
          {!isDefault && (
            <button type="button" onClick={() => setSelectedDate(defaultDate())}
              className="min-h-10 shrink-0 rounded-full bg-accent/10 px-3.5 text-xs font-semibold text-accent transition-transform active:scale-95">
              {isWeekend(new Date()) ? "Next week" : "Today"}
            </button>
          )}
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto px-5 pb-24 pt-3 no-scrollbar"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {(offline || savedMenu) && !loading && (
          <p role="status" className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
            {offline && <WifiOff aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
            {savedMenu ? (offline ? "Offline · Showing saved menus" : "Couldn't update · Showing saved menus") : "You're offline"}
          </p>
        )}
        {loading ? (
          <div className="space-y-1.5" aria-label="Loading menu">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3.5 rounded-xl border border-border/50 bg-card px-4 py-3">
                <span className="h-8 w-8 animate-pulse rounded-full bg-secondary" />
                <span className="h-3 animate-pulse rounded bg-secondary" style={{ width: `${55 - i * 8}%` }} />
              </div>
            ))}
            <p className="flex items-center justify-center gap-2 pt-2 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading menu…
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-destructive/15 bg-destructive/5 p-5 text-center">
            <p className="text-sm font-medium text-destructive">{error}</p>
            <Button variant="link" type="button" onClick={fetchMenu} className="mt-2.5 text-xs font-semibold text-accent active:opacity-70">
              Try again
            </Button>
          </div>
        ) : categorized && items && items.length > 0 ? (
          <div key={dateKey} className="space-y-5 animate-page-in">
            {categorized.hasCategories ? (
              <>
                <MenuSection title="Entrées" items={categorized.main} />
                <MenuSection title="Sides" items={categorized.side} />
                <MenuSection title="Salad & Fresh" items={categorized.salad} />
                <MenuSection title="Also Serving" items={categorized.other} />
              </>
            ) : (
              <MenuSection title="Menu" items={items} />
            )}
          </div>
        ) : (
          <div key={dateKey} className="animate-page-in">{renderEmpty()}</div>
        )}

        <div className="mt-4 rounded-xl bg-secondary/50 p-4">
          <div className="flex items-start gap-2.5">
            <Leaf className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/70" />
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              Allergy meals available.
            </p>
          </div>
        </div>

        <a href={DINING_URL} target="_blank" rel="noopener noreferrer"
          className="surface-cta mt-3 flex w-full items-center justify-between rounded-xl px-5 py-4 transition-transform active:scale-[0.98]">
          <div className="flex items-center gap-3.5">
            <CalendarDays aria-hidden="true" className="h-5 w-5 dark:text-accent" />
            <div>
              <p className="text-sm font-semibold tracking-tight">Full Dining Calendar</p>
              <p className="mt-0.5 text-xs opacity-65">Opens in browser</p>
            </div>
          </div>
          <ExternalLink className="h-4 w-4 opacity-60" />
        </a>
      </div>
    </div>
  );
}
