import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "FAQ — Free Resume Analysis & Optimization",
  description:
    "Answers about free analyses, pricing, file formats, and how ResumeBoost avoids fabricating your resume content.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="text-center">
        <Badge variant="eyebrow">FAQ</Badge>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Questions,{" "}
          <UnderlineHighlight>answered honestly.</UnderlineHighlight>
        </h1>
      </div>

      <div className="mt-12">
        <FaqAccordion />
      </div>
    </div>
  );
}
