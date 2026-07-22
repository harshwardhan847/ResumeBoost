import type { Metadata } from "next";

import { PricingSection } from "@/components/marketing/pricing-section";

export const metadata: Metadata = {
  title: "Pricing — ResumeBoost",
  description:
    "Free resume analysis, always. Pay once for an optimized resume (₹49), resume + cover letter (₹79), or the full career pack (₹99) — no subscriptions.",
};

export default function PricingPage() {
  return (
    <div className="pt-8">
      <PricingSection />
    </div>
  );
}
