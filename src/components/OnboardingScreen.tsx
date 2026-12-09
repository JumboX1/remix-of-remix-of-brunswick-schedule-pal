import { ClassType } from "@/lib/schedule";
import { BookOpen, GraduationCap } from "lucide-react";

interface OnboardingScreenProps {
  onSelect: (type: ClassType) => void;
}

export function OnboardingScreen({ onSelect }: OnboardingScreenProps) {
  return (
    <div className="flex min-h-screen min-h-[100dvh] flex-col items-center justify-center bg-background px-6 safe-top">
      <div className="w-full max-w-sm text-center animate-page-in">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
          WickCentral · Upper School
        </p>
        <h1 className="mb-2 text-3xl leading-tight">Welcome to Brunswick</h1>
        <p className="mb-10 text-sm text-muted-foreground">
          Choose your grade to get started
        </p>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => onSelect("underclassman")}
            className="flex w-full flex-col items-center rounded-xl border border-border/80 bg-card px-6 py-5 shadow-sm transition-all active:scale-[0.98] active:bg-secondary"
          >
            <BookOpen aria-hidden="true" className="mb-2 h-6 w-6 text-accent" />
            <span className="text-base font-semibold">Underclassman</span>
            <span className="text-xs text-muted-foreground mt-1">Grades 9–10 · First lunch</span>
          </button>

          <button
            type="button"
            onClick={() => onSelect("upperclassman")}
            className="flex w-full flex-col items-center rounded-xl border border-border/80 bg-card px-6 py-5 shadow-sm transition-all active:scale-[0.98] active:bg-secondary"
          >
            <GraduationCap aria-hidden="true" className="mb-2 h-6 w-6 text-accent" />
            <span className="text-base font-semibold">Upperclassman</span>
            <span className="text-xs text-muted-foreground mt-1">Grades 11–12 · Second lunch</span>
          </button>
        </div>

        <p className="mt-8 text-[11px] leading-relaxed text-muted-foreground/70">
          Works offline · Saved only on your device
        </p>
      </div>
    </div>
  );
}
