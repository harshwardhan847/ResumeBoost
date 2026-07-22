import { AlertTriangle, ArrowUpCircle, Info } from "lucide-react";

import { cn } from "@/lib/utils";
import { BrutalCard } from "@/components/ui/brutal-card";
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
}: {
  suggestions: AnalysisSuggestion[];
}) {
  if (suggestions.length === 0) {
    return (
      <BrutalCard className="p-6 text-sm text-muted-foreground">
        No suggestions — this resume already looks strong.
      </BrutalCard>
    );
  }

  const sorted = [...suggestions].sort(
    (a, b) => ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity)
  );

  return (
    <div className="space-y-3">
      {sorted.map((s) => {
        const meta = SEVERITY[s.severity];
        const Icon = meta.icon;
        return (
          <BrutalCard key={s.id} className="flex gap-3 p-4">
            <Icon className={cn("mt-0.5 size-5 shrink-0", meta.className)} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">
                  {s.category}
                </span>
                {s.relatedSection && (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                    {s.relatedSection}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm">{s.message}</p>
            </div>
          </BrutalCard>
        );
      })}
    </div>
  );
}
