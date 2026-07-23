"use client";

import { Check } from "lucide-react";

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
 * Selectable pricing grid. Clicking a card SELECTS it (radio-style) — it does
 * NOT start payment. The parent renders a single confirm/Pay button from the
 * selection, so an accidental tap can never charge the user.
 */
export function TierPicker({
  selected,
  onSelect,
  firstPurchase = false,
  disabled,
}: {
  selected: Tier | null;
  onSelect: (tier: Tier) => void;
  firstPurchase?: boolean;
  disabled?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Optimization plans"
      className="grid gap-5 lg:grid-cols-3"
    >
      {OPTIMIZATION_TIERS.map((tierId) => {
        const tier = TIERS[tierId];
        const price = priceFor(tierId, { firstPurchase });
        const popular = tierId === POPULAR;
        const isSelected = selected === tierId;
        return (
          <button
            key={tierId}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(tierId)}
            disabled={disabled}
            className="group text-left disabled:cursor-not-allowed disabled:opacity-60"
          >
            <BrutalCard
              highlighted={isSelected}
              className={cn(
                "relative flex h-full flex-col p-6 transition-transform",
                "group-hover:-translate-y-1 group-focus-visible:-translate-y-1",
                isSelected && "ring-2 ring-brand ring-offset-2 ring-offset-background"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{tier.name}</span>
                {popular && <Badge variant="brand">POPULAR</Badge>}
              </div>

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
                  isSelected
                    ? "bg-brand text-brand-foreground"
                    : "bg-card group-hover:bg-brand/10"
                )}
              >
                {isSelected ? (
                  <>
                    <Check className="size-4" />
                    Selected
                  </>
                ) : (
                  "Select"
                )}
              </span>
            </BrutalCard>
          </button>
        );
      })}
    </div>
  );
}
