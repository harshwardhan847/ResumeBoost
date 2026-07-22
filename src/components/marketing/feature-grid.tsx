import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { FEATURES } from "@/lib/features";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { IconTile } from "@/components/ui/icon-tile";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";

function FeatureGrid() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="eyebrow">FEATURES</Badge>
        <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          Everything between &ldquo;upload&rdquo; and{" "}
          <UnderlineHighlight>&ldquo;interview.&rdquo;</UnderlineHighlight>
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          The full pipeline — analysis, ATS checking, optimization, cover
          letter, LinkedIn content — each on its own page.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <Link
            key={feature.slug}
            href={`/features/${feature.slug}`}
            className="group"
          >
            <BrutalCard className="flex h-full flex-col p-6 transition-transform group-hover:-translate-y-1">
              <IconTile icon={feature.icon} />
              <h3 className="mt-4 text-lg font-bold tracking-tight">
                {feature.name}
              </h3>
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
    </section>
  );
}

export { FeatureGrid };
