"use client";

import { ArrowRight, Check, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Badge } from "@/components/ui/badge";
import { TIERS, type Tier } from "@/lib/razorpay/pricing";

const ORDER: Tier[] = ["resume", "resume_cover", "career_pack"];
const POPULAR: Tier = "resume_cover";

/**
 * Pricing grid where each card IS the call-to-action — clicking a card starts
 * checkout for that tier (there is no separate bottom button). `busyTier`
 * shows a spinner on the card that's currently opening payment.
 */
export function TierPicker({
  onChoose,
  busyTier,
  disabled,
}: {
  onChoose: (tier: Tier) => void;
  busyTier?: Tier | null;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {ORDER.map((tierId) => {
        const tier = TIERS[tierId];
        const isBusy = busyTier === tierId;
        const popular = tierId === POPULAR;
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
              <p className="mt-3 text-3xl font-bold tracking-tight">
                ₹{tier.amountPaise / 100}
              </p>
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
                    Pay ₹{tier.amountPaise / 100}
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
