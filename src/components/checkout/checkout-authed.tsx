"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, useClerk, useUser } from "@clerk/nextjs";
import { useAction, useQuery } from "convex/react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import posthog from "posthog-js";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { TierPicker } from "@/components/checkout/tier-picker";
import {
  INTRO_COMPARE_AT_PAISE,
  TIERS,
  type Tier,
} from "@/lib/razorpay/pricing";
import {
  getRazorpay,
  loadRazorpayCheckout,
} from "@/lib/razorpay/checkout-loader";

export function CheckoutAuthed({
  analysisId,
  offerIntro = false,
}: {
  analysisId: string | null;
  offerIntro?: boolean;
}) {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const { user } = useUser();
  const analysis = useQuery(
    api.analyses.getAnalysis,
    analysisId ? { id: analysisId as Id<"analyses"> } : "skip"
  );
  // The intro price is first-purchase-only (enforced server-side too). If the
  // user has already paid for anything, drop them onto standard pricing.
  const orders = useQuery(api.orders.listOrdersForUser, {});
  const hasPaid = orders?.some((o) => o.status === "paid") ?? false;
  const introEligible = offerIntro && !hasPaid;

  const createOrder = useAction(api.actions.razorpay.createOrder);

  const [busyTier, setBusyTier] = useState<Tier | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkoutUrl = `/dashboard/checkout?analysisId=${analysisId}${
    offerIntro ? "&offer=intro" : ""
  }`;

  /** A card was clicked: gate on auth, then open payment for that tier. */
  function handleChoose(tier: Tier) {
    if (!isSignedIn) {
      openSignIn({ forceRedirectUrl: checkoutUrl });
      return;
    }
    void handlePay(tier);
  }

  async function handlePay(tier: Tier) {
    if (!analysis || !analysis.parsedResumeId || busyTier) return;
    setError(null);
    setBusyTier(tier);
    try {
      const ok = await loadRazorpayCheckout();
      if (!ok) throw new Error("Could not load the payment window.");

      const order = await createOrder({
        tier,
        parsedResumeId: analysis.parsedResumeId,
        analysisId: analysis._id,
      });
      posthog.capture("optimization_checkout_started", {
        tier,
        has_intro_offer: introEligible,
      });

      const Razorpay = getRazorpay();
      if (!Razorpay) throw new Error("Payment library unavailable.");

      const rzp = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "ResumeBoost",
        description: TIERS[tier].name,
        order_id: order.razorpayOrderId,
        prefill: {
          name: user?.fullName ?? undefined,
          email: user?.primaryEmailAddress?.emailAddress,
        },
        theme: { color: "#f2a93b" },
        handler: () => {
          // Webhook confirms payment; the success page then collects the
          // follow-up answers and triggers generation.
          posthog.capture("optimization_checkout_completed", { tier });
          router.push(`/dashboard/checkout/success?orderId=${order.orderId}`);
        },
        modal: { ondismiss: () => setBusyTier(null) },
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Could not start checkout."
      );
      setBusyTier(null);
    }
  }

  if (!analysisId) {
    return (
      <BrutalCard className="mx-auto max-w-md p-8 text-center">
        <h1 className="text-xl font-bold">No resume selected</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Analyze a resume first, then come back to optimize it.
        </p>
        <Button variant="pill" className="mt-6" render={<Link href="/dashboard/analyze" />}>
          Analyze a resume
        </Button>
      </BrutalCard>
    );
  }

  // Can't optimize until the analysis has finished parsing the resume.
  const processing = analysis !== undefined && !analysis?.parsedResumeId;
  const cardsDisabled = analysis === undefined || processing;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <Badge variant="eyebrow">CHECKOUT</Badge>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          {introEligible ? (
            <>
              Claim your <UnderlineHighlight>₹20 offer.</UnderlineHighlight>
            </>
          ) : (
            <>
              Pick your <UnderlineHighlight>optimization.</UnderlineHighlight>
            </>
          )}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          One-time payment. Tap a plan to pay — you answer a couple of quick
          questions right after, then we generate your files.
        </p>
      </div>

      {introEligible && (
        <div className="mt-10">
          <button
            type="button"
            onClick={() => handleChoose("intro")}
            disabled={cardsDisabled || !!busyTier}
            className="group block w-full text-left disabled:cursor-not-allowed"
          >
            <BrutalCard
              highlighted
              className="flex flex-col gap-5 bg-brand/10 p-6 transition-transform group-hover:-translate-y-1 sm:flex-row sm:items-center sm:justify-between sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="brand">First-time offer</Badge>
                  <span className="text-sm font-medium text-muted-foreground line-through">
                    ₹{INTRO_COMPARE_AT_PAISE / 100}
                  </span>
                </div>
                <p className="mt-2 text-2xl font-bold tracking-tight">
                  {TIERS.intro.name} —{" "}
                  <span className="text-brand">
                    ₹{TIERS.intro.amountPaise / 100}
                  </span>
                </p>
                <ul className="mt-3 space-y-1.5">
                  {TIERS.intro.includes.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm">
                      <Check className="size-4 shrink-0 text-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <span className="flex shrink-0 items-center justify-center gap-2 rounded-full border-2 border-foreground bg-brand px-5 py-2.5 text-sm font-semibold text-brand-foreground">
                {busyTier === "intro" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <>
                    Pay ₹{TIERS.intro.amountPaise / 100}
                    <ArrowRight className="size-4" />
                  </>
                )}
              </span>
            </BrutalCard>
          </button>

          <p className="mt-8 text-center text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            Or get the full package
          </p>
        </div>
      )}

      <div className={introEligible ? "mt-5" : "mt-10"}>
        <TierPicker
          onChoose={handleChoose}
          busyTier={busyTier}
          disabled={cardsDisabled}
        />
      </div>

      <div className="mt-8 text-center">
        {processing && (
          <p className="mb-2 text-sm text-muted-foreground">
            Your analysis is still processing — this unlocks as soon as it
            finishes.
          </p>
        )}
        {!isSignedIn && (
          <p className="text-sm text-muted-foreground">
            You only need an account to pay and download — tap a plan to sign in
            and continue.
          </p>
        )}
        {error && <p className="mt-2 text-sm text-[#e5573f]">{error}</p>}
      </div>
    </div>
  );
}
