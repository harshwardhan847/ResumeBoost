"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SignInButton, useAuth, useUser } from "@clerk/nextjs";
import { useAction, useQuery } from "convex/react";
import { Loader2 } from "lucide-react";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { TierPicker } from "@/components/checkout/tier-picker";
import { TIERS, type Tier } from "@/lib/razorpay/pricing";
import {
  getRazorpay,
  loadRazorpayCheckout,
} from "@/lib/razorpay/checkout-loader";

export function CheckoutAuthed({ analysisId }: { analysisId: string | null }) {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const analysis = useQuery(
    api.analyses.getAnalysis,
    analysisId ? { id: analysisId as Id<"analyses"> } : "skip"
  );
  const createOrder = useAction(api.actions.razorpay.createOrder);

  const [tier, setTier] = useState<Tier>("resume_cover");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePay() {
    if (!analysis) return;
    setError(null);
    setBusy(true);
    try {
      const ok = await loadRazorpayCheckout();
      if (!ok) throw new Error("Could not load the payment window.");

      const order = await createOrder({
        tier,
        parsedResumeId: analysis.parsedResumeId,
        analysisId: analysis._id,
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
          // The webhook is the source of truth for unlocking downloads; the
          // success page subscribes to the order status reactively.
          router.push(`/checkout/success?orderId=${order.orderId}`);
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Could not start checkout."
      );
      setBusy(false);
    }
  }

  if (!analysisId) {
    return (
      <BrutalCard className="mx-auto max-w-md p-8 text-center">
        <h1 className="text-xl font-bold">No resume selected</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Analyze a resume first, then come back to optimize it.
        </p>
        <Button variant="pill" className="mt-6" render={<Link href="/analyze" />}>
          Analyze a resume
        </Button>
      </BrutalCard>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <Badge variant="eyebrow">CHECKOUT</Badge>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Pick your{" "}
          <UnderlineHighlight>optimization.</UnderlineHighlight>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          One-time payment. Your files are generated right after — no
          subscription.
        </p>
      </div>

      <div className="mt-10">
        <TierPicker selected={tier} onSelect={setTier} />
      </div>

      <div className="mt-10 flex flex-col items-center gap-3">
        {isSignedIn ? (
          <Button
            variant="pill"
            size="xl"
            onClick={handlePay}
            disabled={busy || analysis === undefined}
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            Pay ₹{TIERS[tier].amountPaise / 100} &amp; generate
          </Button>
        ) : (
          <>
            <SignInButton
              mode="modal"
              forceRedirectUrl={`/checkout?analysisId=${analysisId}`}
            >
              <Button variant="pill" size="xl">
                Sign in to continue
              </Button>
            </SignInButton>
            <p className="text-sm text-muted-foreground">
              You only need an account to pay and download.
            </p>
          </>
        )}
        {error && <p className="text-sm text-[#e5573f]">{error}</p>}
      </div>
    </div>
  );
}
