"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { AlertTriangle, ArrowRight, Clock, Loader2, Sparkles } from "lucide-react";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/analysis/score-ring";
import { SectionBreakdownList } from "@/components/analysis/section-breakdown";
import { SuggestionList } from "@/components/analysis/suggestion-list";
import { IntroOfferBanner } from "@/components/analysis/intro-offer-banner";
import {
  formatClock,
  useIntroCountdown,
} from "@/components/analysis/use-intro-countdown";
import { INTRO_COMPARE_AT_PAISE, TIERS } from "@/lib/razorpay/pricing";
import { checkoutHref } from "@/lib/checkout-url";
import {
  SCORE_LABELS,
  toneColor,
  type AnalysisScores,
} from "@/lib/analysis-types";

const INTRO_PRICE = TIERS.intro.amountPaise / 100;
const INTRO_COMPARE_AT = INTRO_COMPARE_AT_PAISE / 100;

const SECONDARY_SCORES: (keyof AnalysisScores)[] = [
  "ats",
  "keywordMatch",
  "formatting",
  "grammar",
  "readability",
];

/**
 * The full analysis report. Shared by the public route `/analyze/[id]` and the
 * signed-in dashboard route `/dashboard/analysis/[id]` so a logged-in user
 * stays inside the dashboard shell.
 */
export function AnalysisReport({ analysisId }: { analysisId: string }) {
  const analysis = useQuery(api.analyses.getAnalysis, {
    id: analysisId as Id<"analyses">,
  });
  // The intro offer is first-purchase-only, so once the user has any paid
  // order the banner is no longer relevant to them.
  const orders = useQuery(api.orders.listOrdersForUser, {});
  const hasUsedIntro = orders?.some((o) => o.status === "paid") ?? false;

  if (analysis === undefined) {
    return <CenteredState icon="spin" title="Loading your report…" />;
  }
  if (analysis === null) {
    return (
      <CenteredState
        icon="alert"
        title="Report not found"
        subtitle="This analysis may have expired or belongs to another session."
      />
    );
  }
  if (analysis.status === "pending") {
    return (
      <CenteredState
        icon="spin"
        title="Analyzing your resume…"
        subtitle="Parsing it, scoring ATS compatibility, and writing suggestions. This can take up to a minute — the page updates on its own, no need to refresh."
      />
    );
  }
  if (analysis.status === "error" || !analysis.scores) {
    return (
      <CenteredState
        icon="alert"
        title="Something went wrong"
        subtitle={
          analysis.error ??
          "We couldn't finish this analysis. Please try again."
        }
      />
    );
  }

  const scores = analysis.scores;
  const unlocked = analysis.unlocked ?? false;
  const lockedCount = analysis.lockedCount ?? 0;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="eyebrow">YOUR ANALYSIS</Badge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Here&apos;s where you stand
          </h1>
        </div>
        <Button
          variant="pill"
          className="shrink-0"
          render={
            <Link href={checkoutHref(analysisId, { intro: !hasUsedIntro })} />
          }
        >
          <Sparkles className="size-4" />
          Generate a better resume
        </Button>
      </div>

      {!unlocked ? (
        <FilteredOutWarning
          analysisId={analysisId}
          interviewScore={scores.interview}
          lockedCount={lockedCount}
          hasUsedIntro={hasUsedIntro}
        />
      ) : (
        !hasUsedIntro && (
          <div className="mt-8">
            <IntroOfferBanner analysisId={analysisId} />
          </div>
        )
      )}

      <div className="mt-10 grid items-center gap-6 lg:grid-cols-[auto_1fr]">
        <BrutalCard highlighted className="flex justify-center p-8">
          <ScoreRing
            score={scores.interview}
            label={SCORE_LABELS.interview}
            size={160}
          />
        </BrutalCard>
        <BrutalCard className="grid grid-cols-1 gap-x-8 gap-y-5 p-6 sm:grid-cols-2">
          {SECONDARY_SCORES.map((key) => (
            <MiniScore key={key} label={SCORE_LABELS[key]} value={scores[key]} />
          ))}
        </BrutalCard>
      </div>

      {analysis.sectionBreakdown &&
        Object.keys(analysis.sectionBreakdown).length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-bold tracking-tight">
              Section-by-section
            </h2>
            <div className="mt-5">
              <SectionBreakdownList breakdown={analysis.sectionBreakdown} />
            </div>
          </section>
        )}

      <section className="mt-14">
        <h2 className="text-2xl font-bold tracking-tight">What to fix</h2>
        <div className="mt-5">
          <SuggestionList
            suggestions={analysis.suggestions ?? []}
            lockedCount={lockedCount}
            analysisId={analysisId}
          />
        </div>
      </section>

      <BrutalCard
        highlighted
        className="mt-14 flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:justify-between sm:text-left"
      >
        <div>
          <h3 className="text-xl font-bold tracking-tight">
            Want these fixes applied for you?
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Get an optimized, ATS-safe resume (PDF + DOCX) — plus an optional
            cover letter and LinkedIn content.
          </p>
        </div>
        <Button
          variant="pill"
          size="lg"
          render={
            <Link href={checkoutHref(analysisId, { intro: !hasUsedIntro })} />
          }
        >
          See optimization plans
        </Button>
      </BrutalCard>
    </div>
  );
}

/**
 * The low-score warning shown until the analysis is unlocked. Doubles as a
 * conversion surface: while the intro window is live (and the user hasn't used
 * it yet) it carries the limited-time offer + countdown to generate a better
 * resume; otherwise it falls back to a plain generate CTA.
 */
function FilteredOutWarning({
  analysisId,
  interviewScore,
  lockedCount,
  hasUsedIntro,
}: {
  analysisId: string;
  interviewScore: number;
  lockedCount: number;
  hasUsedIntro: boolean;
}) {
  const { remaining, live } = useIntroCountdown(analysisId);
  const showIntro = !hasUsedIntro;
  const href = checkoutHref(analysisId, { intro: showIntro && live });

  return (
    <BrutalCard className="mt-8 border-[#e5573f] p-5">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#e5573f]" />
        <div>
          <h2 className="text-base font-bold tracking-tight">
            This resume is likely being filtered out
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            An interview score of {interviewScore}/100 means most ATS and
            recruiters screen it before a human reads it. We found{" "}
            {lockedCount > 0
              ? `several more issues below — the top ones are shown, the rest unlock with your optimized resume.`
              : `the issues below. Generate an optimized, ATS-safe version to fix them.`}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t-2 border-foreground/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {showIntro && (
            <>
              <Badge variant="brand">Limited-time offer</Badge>
              <span className="flex items-baseline gap-1.5">
                <span className="text-sm font-medium text-muted-foreground line-through">
                  ₹{INTRO_COMPARE_AT}
                </span>
                <span className="text-lg font-bold tracking-tight">
                  ₹{INTRO_PRICE}
                </span>
              </span>
              {live && (
                <span className="flex items-center gap-1.5 rounded-full border-2 border-foreground bg-card px-2.5 py-1">
                  <Clock className="size-3.5 text-brand" />
                  <span className="font-mono text-xs font-bold tabular-nums">
                    {remaining === null ? "15:00" : formatClock(remaining)}
                  </span>
                </span>
              )}
            </>
          )}
        </div>
        <Button
          variant="pill"
          className="shrink-0"
          render={<Link href={href} />}
        >
          <Sparkles className="size-4" />
          {showIntro && live
            ? `Generate a better resume for ₹${INTRO_PRICE}`
            : "Generate a better resume"}
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </BrutalCard>
  );
}

function MiniScore({ label, value }: { label: string; value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm font-bold">{value}</span>
      </div>
      <div className="mt-1.5 h-2 w-full rounded-full bg-muted">
        <div
          className="h-2 rounded-full"
          style={{ width: `${clamped}%`, backgroundColor: toneColor(clamped) }}
        />
      </div>
    </div>
  );
}

function CenteredState({
  icon,
  title,
  subtitle,
}: {
  icon: "spin" | "alert";
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      {icon === "spin" ? (
        <Loader2 className="size-9 animate-spin text-brand" />
      ) : (
        <AlertTriangle className="size-9 text-[#e5573f]" />
      )}
      <h1 className="mt-4 text-2xl font-bold tracking-tight">{title}</h1>
      {subtitle && (
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      )}
    </div>
  );
}
