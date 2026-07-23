import Link from "next/link";
import { Check, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { TIERS, type Tier } from "@/lib/razorpay/pricing";

// Which tiers to show, in order. Prices, names, and inclusions all come from
// the single source of truth in `src/lib/razorpay/pricing.ts` — edit prices
// there and every surface (this page, checkout, the report) updates.
const SHOWN: Tier[] = ["resume", "resume_cover", "career_pack"];
const POPULAR: Tier = "resume_cover";

function PricingSection({ showHeading = true }: { showHeading?: boolean }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      {showHeading && (
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="eyebrow">PRICING</Badge>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Pay once you&apos;ve{" "}
            <UnderlineHighlight>seen the report.</UnderlineHighlight>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            No subscriptions. The analysis is free with your account — you only
            pay when you want the optimized files.
          </p>
        </div>
      )}

      <BrutalCard className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-3 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="text-sm font-bold text-success">FREE TO START</p>
          <p className="mt-1 text-lg font-semibold">
            A free resume analysis every day with a free account.
          </p>
        </div>
        <Button variant="pill" render={<Link href="/dashboard/analyze" />}>
          <Sparkles className="size-4" />
          Analyze for free
        </Button>
      </BrutalCard>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {SHOWN.map((tierId) => {
          const tier = TIERS[tierId];
          const popular = tierId === POPULAR;
          return (
            <BrutalCard
              key={tierId}
              highlighted={popular}
              className={cn(
                "relative flex flex-col p-6 sm:p-7",
                popular && "lg:-translate-y-2"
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

              <p className="font-semibold">{tier.name}</p>
              <p className="mt-3 text-4xl font-bold tracking-tight">
                ₹{tier.amountPaise / 100}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                {tier.description}
              </p>

              <ul className="mt-6 flex-1 space-y-3">
                {tier.includes.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <Check className="size-4 shrink-0 text-success" />
                    {item}
                  </li>
                ))}
              </ul>

              <Button
                variant={popular ? "pill" : "pill-outline"}
                className="mt-7 w-full"
                render={<Link href="/dashboard/generate" />}
              >
                Get started
              </Button>
            </BrutalCard>
          );
        })}
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        One-time payments only — cancel nothing, because there&apos;s nothing
        to cancel.
      </p>
    </section>
  );
}

export { PricingSection };
