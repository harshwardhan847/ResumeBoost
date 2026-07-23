"use client";

import { useEffect, useState } from "react";

import { INTRO_OFFER_WINDOW_MS } from "@/lib/razorpay/pricing";

/**
 * Reads (or creates) the per-analysis offer deadline in localStorage so the
 * countdown is stable across reloads instead of restarting every visit. The
 * clock is a client-side urgency window; the actual first-time price is
 * enforced server-side in actions/razorpay.createOrder.
 *
 * Shared by the intro-offer banner and the "filtered out" warning so both show
 * the same deadline for a given analysis.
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

export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * Live intro-offer countdown for one analysis. `remaining` is null until
 * mounted on the client (so server and first client render match); `live` is
 * true while the window is open (and during that null pre-mount frame).
 */
export function useIntroCountdown(analysisId: string) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const deadline = getDeadline(analysisId);
    const tick = () => setRemaining(Math.max(0, deadline - Date.now()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [analysisId]);

  const live = remaining === null || remaining > 0;
  return { remaining, live };
}
