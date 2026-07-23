import Link from "next/link";
import {
  Check,
  FileText,
  Gauge,
  PencilLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { BrutalCard } from "@/components/ui/brutal-card";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";

const TRUST_ITEMS = [
  "Free account — no card required",
  "3 free analyses every day",
  "Never fabricates your experience",
];

function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-20 lg:px-8 lg:pt-20">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-8">
        <div>
          <span className="inline-flex h-8 items-center gap-2 rounded-full border border-foreground/15 bg-card px-3 text-sm font-medium">
            <span className="size-2 rounded-full bg-success" />
            Free to start — no card required
          </span>

          <h1 className="mt-6 text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl sm:leading-[1.05] lg:text-6xl">
            Stop guessing
            <br />
            why you get{" "}
            <UnderlineHighlight>no callbacks.</UnderlineHighlight>
          </h1>

          <p className="mt-6 max-w-lg text-lg text-muted-foreground">
            Upload your resume and get a full AI analysis in minutes — ATS
            compatibility, interview readiness, keyword match, grammar, and
            exactly what to fix. Like the report? Pay once to get an
            optimized, ATS-safe resume, cover letter, and LinkedIn profile.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              size="xl"
              variant="pill"
              render={<Link href="/dashboard/analyze" />}
            >
              <Sparkles className="size-4" />
              Analyze my resume free
            </Button>
            <Button
              size="xl"
              variant="pill-outline"
              render={<Link href="/dashboard/build" />}
            >
              <PencilLine className="size-4" />
              Create your resume
            </Button>
          </div>

          <ul className="mt-8 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
            {TRUST_ITEMS.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-sm text-foreground/80"
              >
                <Check className="size-4 text-success" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <BrutalCard className="p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-foreground/10 pb-3">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <span className="size-2 rounded-full bg-success" />
                Analysis — just now
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                resume.pdf
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-foreground/10 p-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-brand/20 text-brand">
                  <Gauge className="size-4" />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">ATS compatibility</p>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted">
                    <div className="h-1.5 w-[82%] rounded-full bg-brand" />
                  </div>
                </div>
                <span className="text-sm font-semibold">82</span>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-foreground/10 p-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-brand/20 text-brand">
                  <FileText className="size-4" />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">Keyword match</p>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted">
                    <div className="h-1.5 w-[68%] rounded-full bg-brand" />
                  </div>
                </div>
                <span className="text-sm font-semibold">68</span>
              </div>

              <div className="flex items-center gap-3 rounded-xl border-2 border-foreground bg-muted/60 p-3">
                <span className="flex size-9 items-center justify-center rounded-lg border-2 border-foreground bg-success/20 text-success">
                  <ShieldCheck className="size-4" />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">3 quick fixes suggested</p>
                  <p className="text-xs text-muted-foreground">
                    Weak verbs, missing metrics, one formatting issue
                  </p>
                </div>
              </div>
            </div>
          </BrutalCard>

          <BrutalCard
            highlighted
            className="absolute -top-6 -right-4 hidden bg-card px-4 py-3 sm:block"
          >
            <p className="text-xs text-muted-foreground">Interview score</p>
            <p className="text-2xl font-bold text-success">87/100</p>
          </BrutalCard>

          <BrutalCard className="absolute -bottom-6 -left-4 hidden max-w-[220px] bg-card px-4 py-3 sm:block">
            <p className="text-xs font-semibold">Optimized resume ready</p>
            <p className="text-xs text-muted-foreground">
              1-page PDF + DOCX, ATS-safe
            </p>
          </BrutalCard>
        </div>
      </div>
    </section>
  );
}

export { Hero };
