import type { Metadata } from "next";

import { PricingSection } from "@/components/marketing/pricing-section";
import { pageMetadata } from "@/lib/seo";
import { TIERS } from "@/lib/razorpay";

export const metadata: Metadata = pageMetadata({
  title: "Pricing — Free Analysis, One-Time Resume Optimization",
  description:
    `Free resume analysis, always. Pay once for an optimized resume (₹${TIERS.resume.amountPaise / 100}), resume + cover letter (₹${TIERS.resume_cover.amountPaise / 100}), or the full career pack (₹${TIERS.career_pack.amountPaise / 100}) — no subscriptions.`,
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <div className="pt-8">
      <PricingSection />
    </div>
  );
}
