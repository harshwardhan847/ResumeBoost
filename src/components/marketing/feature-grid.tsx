import {
  FileCheck2,
  Gauge,
  IdCard,
  Mail,
  ShieldCheck,
  SpellCheck2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { IconTile } from "@/components/ui/icon-tile";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";

const FEATURES = [
  {
    icon: Gauge,
    title: "Full analysis report",
    description:
      "Interview score, ATS compatibility, keyword match, formatting, grammar, and readability — each with a written reason, not just a number.",
    highlighted: true,
  },
  {
    icon: FileCheck2,
    title: "ATS-safe resume optimization",
    description:
      "Better wording, stronger action verbs, tighter bullet points, and section ordering rebuilt so applicant tracking systems can actually parse it.",
    highlighted: false,
  },
  {
    icon: SpellCheck2,
    title: "Grammar & readability fixes",
    description:
      "Weak phrasing, generic project descriptions, and missing measurable achievements get flagged with specific, actionable fixes.",
    highlighted: false,
  },
  {
    icon: Mail,
    title: "Cover letter generation",
    description:
      "A personalized cover letter built from your resume, the role you're targeting, and the job description — in your voice, not a template.",
    highlighted: false,
  },
  {
    icon: IdCard,
    title: "LinkedIn profile optimization",
    description:
      "A rewritten headline, About section, skills list, and professional summary generated straight from your optimized resume.",
    highlighted: false,
  },
  {
    icon: ShieldCheck,
    title: "Never fabricates your story",
    description:
      "Optimization only rewords and reorders real content — it can never invent an employer, skill, date, or achievement you didn't have.",
    highlighted: false,
  },
];

function FeatureGrid() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="eyebrow">FEATURES</Badge>
        <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Everything between &ldquo;upload&rdquo; and{" "}
          <UnderlineHighlight>&ldquo;interview.&rdquo;</UnderlineHighlight>
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          The full pipeline — analysis, optimization, cover letter, LinkedIn
          content — in one place, priced per use.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <BrutalCard
            key={feature.title}
            highlighted={feature.highlighted}
            className="p-6"
          >
            <IconTile icon={feature.icon} />
            <h3 className="mt-4 text-lg font-bold tracking-tight">
              {feature.title}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {feature.description}
            </p>
          </BrutalCard>
        ))}
      </div>
    </section>
  );
}

export { FeatureGrid };
