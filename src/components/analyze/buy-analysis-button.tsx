"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth, useClerk, useUser } from "@clerk/nextjs";
import { useAction } from "convex/react";
import { Loader2, Sparkles } from "lucide-react";
import posthog from "posthog-js";

import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { isClerkConfigured } from "@/components/providers/app-providers";
import { EXTRA_ANALYSIS_PAISE } from "@/lib/razorpay/pricing";
import {
  getRazorpay,
  loadRazorpayCheckout,
} from "@/lib/razorpay/checkout-loader";

const PRICE = EXTRA_ANALYSIS_PAISE / 100;

/**
 * Buy one extra analysis (price = EXTRA_ANALYSIS_PAISE) once the free daily
 * allowance is spent. On success the webhook grants a credit; the surrounding
 * quota UI reacts and the uploader reappears — so this component just needs to
 * open payment.
 */
export function BuyAnalysisButton() {
  if (!isClerkConfigured) return null;
  return <BuyAnalysisInner />;
}

function BuyAnalysisInner() {
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const { user } = useUser();
  const createOrder = useAction(api.actions.razorpay.createOrder);

  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleBuy() {
    if (!isSignedIn) {
      openSignIn({ forceRedirectUrl: pathname ?? "/dashboard/analyze" });
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const ok = await loadRazorpayCheckout();
      if (!ok) throw new Error("Could not load the payment window.");

      const order = await createOrder({ tier: "extra_analysis" });
      posthog.capture("extra_analysis_checkout_started", {
        purchase_type: "extra_analysis_credit",
      });

      const Razorpay = getRazorpay();
      if (!Razorpay) throw new Error("Payment library unavailable.");

      const rzp = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "ResumeBoost",
        description: "Extra Analysis",
        order_id: order.razorpayOrderId,
        prefill: {
          name: user?.fullName ?? undefined,
          email: user?.primaryEmailAddress?.emailAddress,
        },
        theme: { color: "#f2a93b" },
        handler: () => {
          // Webhook grants the credit; the quota query updates on its own.
          setConfirming(true);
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

  if (confirming) {
    return (
      <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Payment received — preparing your analysis…
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button variant="pill" onClick={handleBuy} disabled={busy}>
        {busy ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Sparkles className="size-4" />
        )}
        {isSignedIn
          ? `Buy 1 more analysis — ₹${PRICE}`
          : `Sign in to buy — ₹${PRICE}`}
      </Button>
      {error && <p className="text-sm text-[#e5573f]">{error}</p>}
    </div>
  );
}
