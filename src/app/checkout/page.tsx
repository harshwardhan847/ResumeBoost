"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { isClerkConfigured } from "@/components/providers/app-providers";
import { AuthRequiredNotice } from "@/components/checkout/auth-required-notice";
import { CheckoutAuthed } from "@/components/checkout/checkout-authed";

function CheckoutInner() {
  const analysisId = useSearchParams().get("analysisId");

  if (!isClerkConfigured) {
    return (
      <div className="px-4 py-20">
        <AuthRequiredNotice />
      </div>
    );
  }
  return <CheckoutAuthed analysisId={analysisId} />;
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="px-4 py-20 text-center text-muted-foreground">Loading…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
