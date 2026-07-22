import type { Metadata } from "next";

import { Hero } from "@/components/marketing/hero";
import { WhySection } from "@/components/marketing/why-section";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { HowItWorksTimeline } from "@/components/marketing/how-it-works-timeline";
import { PricingSection } from "@/components/marketing/pricing-section";

export const metadata: Metadata = {
  title: "ResumeBoost — Free AI resume analysis, paid resume optimization",
  description:
    "Upload your resume for a free AI-powered analysis: ATS compatibility, interview readiness, keyword match, grammar, and readability. Pay once to get an optimized resume, cover letter, and LinkedIn profile.",
};

export default function LandingPage() {
  return (
    <>
      <Hero />
      <WhySection />
      <FeatureGrid />
      <HowItWorksTimeline />
      <PricingSection />
    </>
  );
}
