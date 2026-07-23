"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import { ArrowRight, PencilLine, Sparkles } from "lucide-react";

import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { UploadAnalyzeFlow } from "@/components/analyze/upload-flow";
import { checkoutHref } from "@/lib/checkout-url";

/**
 * "Generate" tab. Generation is analysis-gated (the optimizer works off a
 * scored resume), so the primary action is "upload a resume" — we analyze it
 * first, then the report's optimize CTA takes over. Users can also jump
 * straight to optimizing a resume they've already analyzed.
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
        Upload a resume and we&apos;ll build a stronger, ATS-safe version. We
        analyze it first (free), then you pick a plan, answer a couple of quick
        questions, and download your files.
      </p>

      <section className="mt-8">
        <UploadAnalyzeFlow
          showHeader={false}
          compactTitle="Upload a resume to optimize"
          compactSubtitle="We'll score it first, then generate the improved version."
        />
      </section>

      <BrutalCard className="mt-6 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-foreground bg-muted">
            <PencilLine className="size-6" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight sm:text-xl">
              No resume yet? Build one from scratch
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Answer a few quick questions, get a free score, then generate your
              optimized one-page resume — from ₹20 for your first purchase.
            </p>
          </div>
        </div>
        <Button
          variant="pill-outline"
          size="lg"
          className="shrink-0"
          render={<Link href="/dashboard/build" />}
        >
          Start building
          <ArrowRight className="size-4" />
        </Button>
      </BrutalCard>

      {(analyses === undefined || complete.length > 0) && (
        <section className="mt-14">
          <h2 className="text-lg font-bold tracking-tight">
            Or optimize one you&apos;ve already analyzed
          </h2>

          <div className="mt-5">
            {analyses === undefined ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full rounded-2xl" />
                <Skeleton className="h-16 w-full rounded-2xl" />
              </div>
            ) : (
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
                        <Link href={checkoutHref(analysis._id, { intro: true })} />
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
        </section>
      )}
    </div>
  );
}
