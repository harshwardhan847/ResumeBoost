"use client";

import { ArrowRight, Check, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Badge } from "@/components/ui/badge";
import {
  OPTIMIZATION_TIERS,
  TIERS,
  priceFor,
  type Tier,
} from "@/lib/razorpay/pricing";

const POPULAR: Tier = "resume_cover";

/**
 * Pricing grid where each card IS the call-to-action — a single click starts
 * payment for that tier (there is no separate select + confirm step).
 * `busyTier` shows a spinner on the card currently opening payment.
 */
export function TierPicker({
  onChoose,
  busyTier,
  firstPurchase = false,
  disabled,
}: {
  onChoose: (tier: Tier) => void;
  busyTier?: Tier | null;
  firstPurchase?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {OPTIMIZATION_TIERS.map((tierId) => {
        const tier = TIERS[tierId];
        const price = priceFor(tierId, { firstPurchase });
        const popular = tierId === POPULAR;
        const isBusy = busyTier === tierId;
        return (
          <button
            key={tierId}
            type="button"
            onClick={() => onChoose(tierId)}
            disabled={disabled || !!busyTier}
            className="group text-left disabled:cursor-not-allowed"
          >
            <BrutalCard
              highlighted={popular}
              className={cn(
                "relative flex h-full flex-col p-6 transition-transform",
                "group-hover:-translate-y-1 group-focus-visible:-translate-y-1"
              )}
            >
              {popular && (
                <Badge
                  variant="brand"
                  className="absolute -top-3 left-1/2 -translate-x-1/2"
                >
                  MOST POPULAR
                </Badge>
              )}
              <span className="font-semibold">{tier.name}</span>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight">
                  ₹{price.amountPaise / 100}
                </span>
                {price.compareAtPaise && (
                  <span className="text-base font-medium text-muted-foreground line-through">
                    ₹{price.compareAtPaise / 100}
                  </span>
                )}
              </div>
              {price.compareAtPaise && (
                <span className="mt-1 text-xs font-semibold text-brand">
                  First-time price
                </span>
              )}

              <p className="mt-2 text-sm text-muted-foreground">
                {tier.description}
              </p>
              <ul className="mt-4 flex-1 space-y-2">
                {tier.includes.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <Check className="size-4 shrink-0 text-success" />
                    {item}
                  </li>
                ))}
              </ul>

              <span
                className={cn(
                  "mt-6 flex items-center justify-center gap-2 rounded-full border-2 border-foreground py-2.5 text-sm font-semibold transition-colors",
                  popular
                    ? "bg-brand text-brand-foreground"
                    : "bg-card group-hover:bg-brand group-hover:text-brand-foreground"
                )}
              >
                {isBusy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <>
                    Pay ₹{price.amountPaise / 100}
                    <ArrowRight className="size-4" />
                  </>
                )}
              </span>
            </BrutalCard>
          </button>
        );
      })}
    </div>
  );
}
