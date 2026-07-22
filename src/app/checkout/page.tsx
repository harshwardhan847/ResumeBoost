"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { isClerkConfigured } from "@/components/providers/app-providers";
import { AuthRequiredNotice } from "@/components/checkout/auth-required-notice";
import { CheckoutAuthed } from "@/components/checkout/checkout-authed";

function CheckoutInner() {
  const params = useSearchParams();
  const analysisId = params.get("analysisId");
  const offerIntro = params.get("offer") === "intro";

  if (!isClerkConfigured) {
    return (
      <div className="px-4 py-20">
        <AuthRequiredNotice />
      </div>
    );
  }
  return <CheckoutAuthed analysisId={analysisId} offerIntro={offerIntro} />;
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="px-4 py-20 text-center text-muted-foreground">Loading…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
