"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { RequireAuth } from "@/components/dashboard/require-auth";
import { CheckoutAuthed } from "@/components/checkout/checkout-authed";

function CheckoutInner() {
  const params = useSearchParams();
  const analysisId = params.get("analysisId");
  const offerIntro = params.get("offer") === "intro";

  return <CheckoutAuthed analysisId={analysisId} offerIntro={offerIntro} />;
}

export default function DashboardCheckoutPage() {
  return (
    <RequireAuth
      title="Sign in to continue to checkout"
      description="Sign in to pick a plan, pay once, and download your optimized resume."
    >
      <Suspense
        fallback={
          <div className="px-4 py-20 text-center text-muted-foreground">
            Loading…
          </div>
        }
      >
        <CheckoutInner />
      </Suspense>
    </RequireAuth>
  );
}
