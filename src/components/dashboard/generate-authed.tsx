"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import { Wand2, Sparkles } from "lucide-react";

import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { EmptyState } from "@/components/dashboard/empty-state";

/**
 * "Generate" tab: pick one of your analyzed resumes and turn it into an
 * optimized resume, cover letter, or LinkedIn content. Kicks off the paid
 * checkout → questions → generation flow.
 */
export function GenerateAuthed() {
  const analyses = useQuery(api.analyses.listMyAnalyses, {});
  const complete = analyses?.filter((a) => a.status === "complete") ?? [];

  return (
    <div>
      <Badge variant="eyebrow">GENERATE</Badge>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        Generate an <UnderlineHighlight>optimized resume.</UnderlineHighlight>
      </h1>
      <p className="mt-3 text-muted-foreground">
        Choose a resume you&apos;ve analyzed. You&apos;ll pick a plan, answer a
        couple of quick questions, and we&apos;ll build your ATS-safe resume
        (plus optional cover letter and LinkedIn content).
      </p>

      <div className="mt-8">
        {analyses === undefined && (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        )}

        {analyses && complete.length === 0 && (
          <EmptyState
            icon={Wand2}
            title="Analyze a resume first"
            description="Run a free analysis, then come back here to generate an optimized version."
            ctaLabel="Analyze a resume"
            ctaHref="/dashboard/analyze"
          />
        )}

        {complete.length > 0 && (
          <div className="space-y-3">
            {complete.map((analysis) => (
              <BrutalCard
                key={analysis._id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold">
                    Resume analyzed{" "}
                    {format(new Date(analysis._creationTime), "d MMM yyyy")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Interview score:{" "}
                    <span className="font-semibold text-foreground">
                      {analysis.scores?.interview ?? "—"}
                    </span>
                    {analysis.targetRole ? ` · ${analysis.targetRole}` : ""}
                  </p>
                </div>
                <Button
                  variant="pill"
                  size="sm"
                  render={
                    <Link href={`/checkout?analysisId=${analysis._id}`} />
                  }
                >
                  <Sparkles className="size-3.5" />
                  Optimize &amp; generate
                </Button>
              </BrutalCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
