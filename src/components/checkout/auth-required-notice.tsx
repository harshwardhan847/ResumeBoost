import Link from "next/link";

import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";

export function AuthRequiredNotice() {
  return (
    <BrutalCard className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-2xl font-bold tracking-tight">
        Checkout needs authentication
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Purchases require a signed-in account (powered by Clerk). Add your
        Clerk and Razorpay keys to the environment to enable checkout. Your
        free analysis is unaffected.
      </p>
      <Button variant="pill" className="mt-6 w-full" render={<Link href="/analyze" />}>
        Back to analysis
      </Button>
    </BrutalCard>
  );
}
