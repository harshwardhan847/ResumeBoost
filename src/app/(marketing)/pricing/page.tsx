import type { Metadata } from "next";

import { PricingSection } from "@/components/marketing/pricing-section";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pricing — Free Analysis, One-Time Resume Optimization",
  description:
    "Free resume analysis, always. Pay once for an optimized resume (₹49), resume + cover letter (₹79), or the full career pack (₹99) — no subscriptions.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <div className="pt-8">
      <PricingSection />
    </div>
  );
}
