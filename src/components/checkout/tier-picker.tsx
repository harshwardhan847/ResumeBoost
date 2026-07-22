"use client";

import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Badge } from "@/components/ui/badge";
import { TIERS, type Tier } from "@/lib/razorpay/pricing";

const ORDER: Tier[] = ["resume", "resume_cover", "career_pack"];
const POPULAR: Tier = "resume_cover";

export function TierPicker({
  selected,
  onSelect,
}: {
  selected: Tier;
  onSelect: (tier: Tier) => void;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {ORDER.map((tierId) => {
        const tier = TIERS[tierId];
        const isSelected = selected === tierId;
        return (
          <button
            key={tierId}
            type="button"
            onClick={() => onSelect(tierId)}
            className="text-left"
          >
            <BrutalCard
              highlighted={isSelected}
              className={cn(
                "relative flex h-full flex-col p-6 transition-transform",
                isSelected && "-translate-y-1"
              )}
            >
              {tierId === POPULAR && (
                <Badge
                  variant="brand"
                  className="absolute -top-3 left-1/2 -translate-x-1/2"
                >
                  MOST POPULAR
                </Badge>
              )}
              <div className="flex items-center justify-between">
                <span className="font-semibold">{tier.name}</span>
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full border-2 border-foreground",
                    isSelected && "bg-brand"
                  )}
                >
                  {isSelected && <Check className="size-3" />}
                </span>
              </div>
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
            </BrutalCard>
          </button>
        );
      })}
    </div>
  );
}
