"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, useClerk, useUser } from "@clerk/nextjs";
import { useAction, useQuery } from "convex/react";
import { ArrowRight, Check, Clock, Loader2, ShieldCheck } from "lucide-react";
import posthog from "posthog-js";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { TierPicker } from "@/components/checkout/tier-picker";
import {
  formatClock,
  useIntroCountdown,
} from "@/components/analysis/use-intro-countdown";
import { TIERS, priceFor, type Tier } from "@/lib/razorpay/pricing";
import {
  getRazorpay,
  loadRazorpayCheckout,
} from "@/lib/razorpay/checkout-loader";
import { checkoutHref } from "@/lib/checkout-url";

const DEFAULT_TIER: Tier = "resume";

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
  // The first-purchase discount is first-purchase-only (enforced server-side
  // too). If the user has already paid for anything, drop them onto standard
  // pricing.
  const orders = useQuery(api.orders.listOrdersForUser, {});
  const hasPaid = orders?.some((o) => o.status === "paid") ?? false;
  const introEligible = offerIntro && !hasPaid;

  const { remaining, live } = useIntroCountdown(analysisId ?? "none");

  const createOrder = useAction(api.actions.razorpay.createOrder);

  const [selectedTier, setSelectedTier] = useState<Tier>(DEFAULT_TIER);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const returnUrl = checkoutHref(analysisId, { intro: offerIntro });

  async function handlePay() {
    if (!isSignedIn) {
      openSignIn({ forceRedirectUrl: returnUrl });
      return;
    }
    if (!analysis || !analysis.parsedResumeId || busy) return;
    setError(null);
    setBusy(true);
    try {
      const ok = await loadRazorpayCheckout();
      if (!ok) throw new Error("Could not load the payment window.");

      const order = await createOrder({
        tier: selectedTier,
        parsedResumeId: analysis.parsedResumeId,
        analysisId: analysis._id,
        applyIntro: introEligible,
      });
      posthog.capture("optimization_checkout_started", {
        tier: selectedTier,
        has_intro_offer: introEligible,
      });

      const Razorpay = getRazorpay();
      if (!Razorpay) throw new Error("Payment library unavailable.");

      const rzp = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "ResumeBoost",
        description: TIERS[selectedTier].name,
        order_id: order.razorpayOrderId,
        prefill: {
          name: user?.fullName ?? undefined,
          email: user?.primaryEmailAddress?.emailAddress,
        },
        theme: { color: "#f2a93b" },
        handler: () => {
          // The webhook confirms payment and auto-starts generation; the
          // success page then shows progress and downloads.
          posthog.capture("optimization_checkout_completed", {
            tier: selectedTier,
          });
          router.push(`/dashboard/checkout/success?orderId=${order.orderId}`);
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Could not start checkout.");
      setBusy(false);
    }
  }

  if (!analysisId) {
    return (
      <BrutalCard className="mx-auto mt-16 max-w-md p-8 text-center">
        <h1 className="text-xl font-bold">No resume selected</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Analyze a resume first, then come back to optimize it.
        </p>
        <Button
          variant="pill"
          className="mt-6"
          render={<Link href="/dashboard/analyze" />}
        >
          Analyze a resume
        </Button>
      </BrutalCard>
    );
  }

  // Can't optimize until the analysis has finished parsing the resume.
  const processing = analysis !== undefined && !analysis?.parsedResumeId;
  const cardsDisabled = analysis === undefined || processing;

  const price = priceFor(selectedTier, { firstPurchase: introEligible });
  const tier = TIERS[selectedTier];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <Badge variant="eyebrow">CHECKOUT</Badge>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          {introEligible ? (
            <>
              Claim your <UnderlineHighlight>first-time price.</UnderlineHighlight>
            </>
          ) : (
            <>
              Pick your <UnderlineHighlight>optimization.</UnderlineHighlight>
            </>
          )}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          One-time payment. Choose a plan, review it, then pay — generation
          starts automatically.
        </p>
        {introEligible && live && (
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-brand/10 px-3 py-1.5 text-sm font-semibold">
            <Clock className="size-4 text-brand" />
            First-time price ends in{" "}
            <span className="font-mono tabular-nums">
              {remaining === null ? "15:00" : formatClock(remaining)}
            </span>
          </span>
        )}
      </div>

      <div className="mt-10">
        <TierPicker
          selected={selectedTier}
          onSelect={setSelectedTier}
          firstPurchase={introEligible}
          disabled={cardsDisabled || busy}
        />
      </div>

      {/* Order summary + single confirm button — the ONLY thing that pays. */}
      <BrutalCard
        highlighted
        className="mt-8 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="text-sm text-muted-foreground">You&apos;re buying</p>
          <p className="mt-0.5 text-lg font-bold tracking-tight">{tier.name}</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {tier.includes.map((item) => (
              <li
                key={item}
                className="flex items-center gap-1.5 text-xs text-muted-foreground"
              >
                <Check className="size-3.5 shrink-0 text-success" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
          <div className="flex items-baseline gap-2">
            {price.compareAtPaise && (
              <span className="text-base font-medium text-muted-foreground line-through">
                ₹{price.compareAtPaise / 100}
              </span>
            )}
            <span className="text-3xl font-bold tracking-tight">
              ₹{price.amountPaise / 100}
            </span>
          </div>
          <Button
            variant="pill"
            size="lg"
            onClick={() => void handlePay()}
            disabled={cardsDisabled || busy}
            className="w-full sm:w-auto"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                Pay ₹{price.amountPaise / 100}
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>
      </BrutalCard>

      <div className="mt-5 flex flex-col items-center gap-2 text-center">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5" />
          Secure payment via Razorpay · One-time, no subscription
        </p>
        {processing && (
          <p className="text-sm text-muted-foreground">
            Your analysis is still processing — this unlocks as soon as it
            finishes.
          </p>
        )}
        {error && <p className="text-sm text-[#e5573f]">{error}</p>}
      </div>
    </div>
  );
}
