"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import {
  INTRO_COMPARE_AT_PAISE,
  INTRO_OFFER_WINDOW_MS,
  TIERS,
} from "@/lib/razorpay/pricing";

const INTRO_PRICE = TIERS.intro.amountPaise / 100;
const COMPARE_AT = INTRO_COMPARE_AT_PAISE / 100;

/**
 * Reads (or creates) the per-analysis offer deadline in localStorage so the
 * countdown is stable across reloads instead of restarting every visit. The
 * clock is a client-side urgency window; the actual first-time price is
 * enforced server-side in actions/razorpay.createOrder.
 */
function getDeadline(analysisId: string): number {
  const key = `rb_intro_deadline_${analysisId}`;
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const ms = Number(stored);
      if (Number.isFinite(ms)) return ms;
    }
    const deadline = Date.now() + INTRO_OFFER_WINDOW_MS;
    localStorage.setItem(key, String(deadline));
    return deadline;
  } catch {
    // localStorage unavailable (private mode / SSR guard) — run a fresh window.
    return Date.now() + INTRO_OFFER_WINDOW_MS;
  }
}

function useCountdown(analysisId: string) {
  // null until mounted on the client, so server and first client render match.
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const deadline = getDeadline(analysisId);
    const tick = () => setRemaining(Math.max(0, deadline - Date.now()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [analysisId]);

  return remaining;
}

function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function IntroOfferBanner({ analysisId }: { analysisId: string }) {
  const remaining = useCountdown(analysisId);
  const live = remaining === null || remaining > 0;

  // While the offer window is live, checkout opens on the intro deal. Once it
  // lapses, hand off to standard pricing so the urgency stays honest.
  const href = live
    ? `/dashboard/checkout?analysisId=${analysisId}&offer=intro`
    : `/dashboard/checkout?analysisId=${analysisId}`;

  return (
    <BrutalCard
      highlighted
      className="overflow-hidden bg-brand/10 p-6 sm:p-7"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand">Limited-time offer</Badge>
            <Badge variant="eyebrow">First time only</Badge>
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Fix every issue and get a recruiter-ready resume
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We&apos;ll rewrite your resume to clear every flagged problem above —
            ATS-safe, one page, ready to send. Downloadable as PDF and DOCX.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-medium text-muted-foreground line-through">
              ₹{COMPARE_AT}
            </span>
            <span className="text-4xl font-bold tracking-tight">
              ₹{INTRO_PRICE}
            </span>
          </div>

          {live ? (
            <div className="flex items-center gap-2 rounded-full border-2 border-foreground bg-card px-3 py-1.5">
              <Clock className="size-4 text-brand" />
              <span className="text-sm font-medium text-muted-foreground">
                Offer ends in
              </span>
              <span className="font-mono text-sm font-bold tabular-nums">
                {remaining === null ? "15:00" : formatClock(remaining)}
              </span>
            </div>
          ) : (
            <span className="text-sm font-semibold text-[#e5573f]">
              Intro offer expired — standard pricing applies
            </span>
          )}

          <Button
            variant="pill"
            size="xl"
            render={<Link href={href} />}
          >
            <Sparkles className="size-4" />
            {live ? `Generate my resume for ₹${INTRO_PRICE}` : "Optimize this resume"}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </BrutalCard>
  );
}
