"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { isClerkConfigured } from "@/components/providers/app-providers";
import { AuthRequiredNotice } from "@/components/checkout/auth-required-notice";
import { DeliverablesView } from "@/components/checkout/deliverables-view";

function SuccessInner() {
  const orderId = useSearchParams().get("orderId");

  if (!isClerkConfigured) {
    return (
      <div className="px-4 py-20">
        <AuthRequiredNotice />
      </div>
    );
  }
  if (!orderId) {
    return (
      <div className="px-4 py-28 text-center text-muted-foreground">
        No order specified.
      </div>
    );
  }
  return <DeliverablesView orderId={orderId} />;
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-28 text-center text-muted-foreground">Loading…</div>
      }
    >
      <SuccessInner />
    </Suspense>
  );
}
