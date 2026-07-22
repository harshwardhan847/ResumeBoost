import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { FEATURES } from "@/lib/features";
import { pageMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { IconTile } from "@/components/ui/icon-tile";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";

export const metadata: Metadata = pageMetadata({
  title: "Features — AI Resume Analysis, ATS Checker & Optimization",
  description:
    "Everything ResumeBoost does: free AI resume analysis, ATS score checking, job-description tailoring, resume optimization, cover letters, and LinkedIn profile content.",
  path: "/features",
});

export default function FeaturesIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="eyebrow">FEATURES</Badge>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Everything between{" "}
          <UnderlineHighlight>upload and interview.</UnderlineHighlight>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Start with a free analysis, then optimize your resume, cover letter,
          and LinkedIn profile — each on its own page below.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <Link key={feature.slug} href={`/features/${feature.slug}`} className="group">
            <BrutalCard className="flex h-full flex-col p-6 transition-transform group-hover:-translate-y-1">
              <IconTile icon={feature.icon} />
              <h2 className="mt-4 text-lg font-bold tracking-tight">
                {feature.name}
              </h2>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">
                {feature.tagline}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                Learn more
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </BrutalCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
