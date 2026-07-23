import Link from "next/link";
import { AlertTriangle, ArrowUpCircle, Info, Lock, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import type { AnalysisSuggestion } from "@/lib/analysis-types";

const SEVERITY: Record<
  AnalysisSuggestion["severity"],
  { label: string; icon: typeof Info; className: string }
> = {
  high: { label: "High impact", icon: AlertTriangle, className: "text-[#e5573f]" },
  medium: { label: "Worth fixing", icon: ArrowUpCircle, className: "text-brand" },
  low: { label: "Minor", icon: Info, className: "text-muted-foreground" },
};

const ORDER: AnalysisSuggestion["severity"][] = ["high", "medium", "low"];

export function SuggestionList({
  suggestions,
  lockedCount = 0,
  analysisId,
}: {
  suggestions: AnalysisSuggestion[];
  lockedCount?: number;
  analysisId?: string;
}) {
  if (suggestions.length === 0) {
    return (
      <BrutalCard className="p-6 text-sm text-muted-foreground">
        No suggestions — this resume already looks strong.
      </BrutalCard>
    );
  }

  const bySeverity = (a: AnalysisSuggestion, b: AnalysisSuggestion) =>
    ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity);
  // Visible fixes first (sorted by severity), then the locked/blurred ones.
  const visible = suggestions.filter((s) => !s.locked).sort(bySeverity);
  const locked = suggestions.filter((s) => s.locked).sort(bySeverity);

  return (
    <div className="space-y-3">
      {visible.map((s) => (
        <SuggestionCard key={s.id} suggestion={s} />
      ))}

      {locked.map((s) => (
        <SuggestionCard key={s.id} suggestion={s} />
      ))}

      {lockedCount > 0 && (
        <BrutalCard
          highlighted
          className="flex flex-col items-center gap-3 p-6 text-center sm:flex-row sm:justify-between sm:text-left"
        >
          <div className="flex items-center gap-3">
            <Lock className="size-5 shrink-0 text-brand" />
            <div>
              <h3 className="text-base font-bold tracking-tight">
                {lockedCount} more {lockedCount === 1 ? "fix is" : "fixes are"}{" "}
                locked
              </h3>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Unlock the full report — and get every fix applied for you in an
                ATS-safe resume.
              </p>
            </div>
          </div>
          <Button
            variant="pill"
            className="shrink-0"
            render={
              <Link
                href={
                  analysisId
                    ? `/dashboard/checkout?analysisId=${analysisId}`
                    : "/dashboard/checkout"
                }
              />
            }
          >
            <Sparkles className="size-4" />
            Unlock all fixes
          </Button>
        </BrutalCard>
      )}
    </div>
  );
}

function SuggestionCard({ suggestion: s }: { suggestion: AnalysisSuggestion }) {
  const meta = SEVERITY[s.severity];
  const Icon = s.locked ? Lock : meta.icon;
  return (
    <BrutalCard className="flex gap-3 p-4">
      <Icon
        className={cn(
          "mt-0.5 size-5 shrink-0",
          s.locked ? "text-muted-foreground" : meta.className
        )}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">
            {s.category}
          </span>
          {s.locked && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {meta.label} · Locked
            </span>
          )}
          {s.relatedSection && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {s.relatedSection}
            </span>
          )}
        </div>
        <p
          className={cn(
            "mt-1 text-sm",
            s.locked && "select-none blur-[5px]"
          )}
          aria-hidden={s.locked || undefined}
        >
          {s.message}
        </p>
      </div>
    </BrutalCard>
  );
}
