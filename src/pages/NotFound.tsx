import { CalendarDays, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-screen min-h-[100dvh] items-center justify-center bg-background px-6 safe-top">
      <div className="w-full max-w-sm text-center animate-page-in">
        <span className="surface-card mx-auto flex h-14 w-14 items-center justify-center rounded-2xl">
          <CalendarDays aria-hidden="true" className="h-6 w-6 text-accent" />
        </span>
        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">WickCentral</p>
        <h1 className="mt-2 text-3xl">That page isn’t here</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The link may be old or incomplete. Your schedule is still right where you left it.
        </p>
        <Link
          to="/"
          className="surface-cta mx-auto mt-7 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-transform active:scale-[0.98]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to my schedule
        </Link>
      </div>
    </main>
  );
}
