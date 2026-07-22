import Link from "next/link";
import { Check, Sparkles, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";

const TIERS = [
  {
    id: "resume",
    name: "Resume Optimization",
    price: "₹49",
    description: "A fully optimized, ATS-safe resume — one time.",
    features: [
      { label: "Optimized, one-page resume", included: true },
      { label: "PDF download", included: true },
      { label: "DOCX download", included: true },
      { label: "Cover letter", included: false },
      { label: "LinkedIn optimization", included: false },
    ],
    popular: false,
  },
  {
    id: "resume_cover",
    name: "Resume + Cover Letter",
    price: "₹79",
    description: "The optimized resume, plus a personalized cover letter.",
    features: [
      { label: "Optimized, one-page resume", included: true },
      { label: "PDF + DOCX download", included: true },
      { label: "Personalized cover letter", included: true },
      { label: "LinkedIn optimization", included: false },
    ],
    popular: true,
  },
  {
    id: "career_pack",
    name: "Career Pack",
    price: "₹99",
    description: "Everything — resume, cover letter, and LinkedIn content.",
    features: [
      { label: "Optimized, one-page resume", included: true },
      { label: "PDF + DOCX download", included: true },
      { label: "Personalized cover letter", included: true },
      { label: "LinkedIn headline, About & summary", included: true },
      { label: "Skills optimization", included: true },
    ],
    popular: false,
  },
];

function PricingSection({ showHeading = true }: { showHeading?: boolean }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      {showHeading && (
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="eyebrow">PRICING</Badge>
          <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Pay once you&apos;ve{" "}
            <UnderlineHighlight>seen the report.</UnderlineHighlight>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            No subscriptions. The free analysis is always free — you only pay
            when you want the optimized files.
          </p>
        </div>
      )}

      <BrutalCard className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-3 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="text-sm font-bold text-success">FREE, NO LOGIN</p>
          <p className="mt-1 text-lg font-semibold">
            3 full resume analyses a day, on us.
          </p>
        </div>
        <Button variant="pill" render={<Link href="/analyze" />}>
          <Sparkles className="size-4" />
          Analyze for free
        </Button>
      </BrutalCard>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {TIERS.map((tier) => (
          <BrutalCard
            key={tier.id}
            highlighted={tier.popular}
            className={cn("relative flex flex-col p-6 sm:p-7", tier.popular && "lg:-translate-y-2")}
          >
            {tier.popular && (
              <Badge variant="brand" className="absolute -top-3 left-1/2 -translate-x-1/2">
                MOST POPULAR
              </Badge>
            )}

            <p className="font-semibold">{tier.name}</p>
            <p className="mt-3 text-4xl font-bold tracking-tight">
              {tier.price}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              {tier.description}
            </p>

            <ul className="mt-6 flex-1 space-y-3">
              {tier.features.map((feature) => (
                <li
                  key={feature.label}
                  className={cn(
                    "flex items-center gap-2 text-sm",
                    !feature.included && "text-muted-foreground/60"
                  )}
                >
                  {feature.included ? (
                    <Check className="size-4 shrink-0 text-success" />
                  ) : (
                    <X className="size-4 shrink-0 text-muted-foreground/40" />
                  )}
                  {feature.label}
                </li>
              ))}
            </ul>

            <Button
              variant={tier.popular ? "pill" : "pill-outline"}
              className="mt-7 w-full"
              render={<Link href={`/analyze?tier=${tier.id}`} />}
            >
              Get started
            </Button>
          </BrutalCard>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        One-time payments only — cancel nothing, because there&apos;s nothing
        to cancel.
      </p>
    </section>
  );
}

export { PricingSection };
