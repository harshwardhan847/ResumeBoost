import type { Metadata } from "next";

import { Hero } from "@/components/marketing/hero";
import { WhySection } from "@/components/marketing/why-section";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { HowItWorksTimeline } from "@/components/marketing/how-it-works-timeline";
import { PricingSection } from "@/components/marketing/pricing-section";
import { RedirectIfSignedIn } from "@/components/marketing/redirect-if-signed-in";

export const metadata: Metadata = {
  // Absolute so the root title template doesn't append a second "| ResumeBoost".
  title: {
    absolute:
      "ResumeBoost — Free AI Resume Analysis & ATS Score Checker",
  },
  description:
    "Upload your resume for a free AI-powered analysis: ATS compatibility, interview readiness, keyword match, grammar, and readability. Pay once to get an optimized resume, cover letter, and LinkedIn profile.",
  alternates: { canonical: "/" },
};

export default function LandingPage() {
  return (
    <>
      <RedirectIfSignedIn />
      <Hero />
      <WhySection />
      <FeatureGrid />
      <HowItWorksTimeline />
      <PricingSection />
    </>
  );
}
