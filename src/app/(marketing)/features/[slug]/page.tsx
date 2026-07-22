import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { FEATURES, getFeature } from "@/lib/features";
import {
  pageMetadata,
  breadcrumbJsonLd,
  faqJsonLd,
} from "@/lib/seo";
import { BrutalCard } from "@/components/ui/brutal-card";
import { IconTile } from "@/components/ui/icon-tile";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { FeatureCta } from "@/components/marketing/feature-cta";

export function generateStaticParams() {
  return FEATURES.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const feature = getFeature(slug);
  if (!feature) return {};
  return pageMetadata({
    title: feature.metaTitle,
    description: feature.metaDescription,
    path: `/features/${feature.slug}`,
    keywords: feature.keywords,
  });
}

export default async function FeaturePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const feature = getFeature(slug);
  if (!feature) notFound();

  const others = FEATURES.filter((f) => f.slug !== feature.slug).slice(0, 3);

  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Features", path: "/features" },
      { name: feature.name, path: `/features/${feature.slug}` },
    ]),
    faqJsonLd(feature.faqs.map((f) => ({ q: f.q, a: f.a }))),
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      {jsonLd.map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href="/features" className="hover:text-foreground">
          Features
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="font-medium text-foreground">{feature.name}</span>
      </nav>

      {/* Hero */}
      <header className="mt-8 max-w-3xl">
        <IconTile icon={feature.icon} />
        <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
          {feature.h1}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">{feature.tagline}</p>
        <div className="mt-7">
          <FeatureCta
            anonHref={feature.ctaHref}
            authedHref={feature.dashboardPath}
            label={feature.ctaLabel}
          />
        </div>
      </header>

      {/* Benefits */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          What you get
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {feature.benefits.map((b) => (
            <BrutalCard key={b.title} className="p-6">
              <h3 className="text-lg font-bold tracking-tight">{b.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {b.description}
              </p>
            </BrutalCard>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          How it works
        </h2>
        <ol className="mt-6 space-y-4">
          {feature.steps.map((step, i) => (
            <li key={i} className="flex items-start gap-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-brand text-sm font-bold text-brand-foreground">
                {i + 1}
              </span>
              <p className="pt-1 text-base">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Frequently asked questions
        </h2>
        <div className="mt-6 space-y-3">
          {feature.faqs.map((f) => (
            <BrutalCard key={f.q} className="p-5">
              <h3 className="text-base font-semibold">{f.q}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.a}</p>
            </BrutalCard>
          ))}
        </div>
      </section>

      {/* CTA */}
      <BrutalCard highlighted className="mt-16 flex flex-col items-center gap-4 p-8 text-center">
        <h2 className="text-2xl font-bold tracking-tight">
          Ready to <UnderlineHighlight>boost your resume?</UnderlineHighlight>
        </h2>
        <FeatureCta
          anonHref={feature.ctaHref}
          authedHref={feature.dashboardPath}
          label={feature.ctaLabel}
        />
      </BrutalCard>

      {/* Interlinks */}
      <section className="mt-16">
        <h2 className="text-lg font-bold tracking-tight">Explore more</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {others.map((f) => (
            <Link key={f.slug} href={`/features/${f.slug}`} className="group">
              <BrutalCard className="flex h-full items-center gap-3 p-4 transition-transform group-hover:-translate-y-0.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-foreground bg-muted">
                  <f.icon className="size-4" />
                </span>
                <span className="text-sm font-semibold">{f.name}</span>
              </BrutalCard>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
