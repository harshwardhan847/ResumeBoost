"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { RequireAuth } from "@/components/dashboard/require-auth";
import { DeliverablesView } from "@/components/checkout/deliverables-view";

function SuccessInner() {
  const orderId = useSearchParams().get("orderId");

  if (!orderId) {
    return (
      <div className="px-4 py-28 text-center text-muted-foreground">
        No order specified.
      </div>
    );
  }
  return <DeliverablesView orderId={orderId} />;
}

export default function DashboardCheckoutSuccessPage() {
  return (
    <RequireAuth
      title="Sign in to view your downloads"
      description="Your generated resume, cover letter, and LinkedIn content live here."
    >
      <Suspense
        fallback={
          <div className="px-4 py-28 text-center text-muted-foreground">
            Loading…
          </div>
        }
      >
        <SuccessInner />
      </Suspense>
    </RequireAuth>
  );
}
