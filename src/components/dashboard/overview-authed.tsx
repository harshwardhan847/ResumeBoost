"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { FileUp, ArrowRight, FileText, Sparkles } from "lucide-react";

import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { TIERS } from "@/lib/razorpay/pricing";
import { FEATURES } from "@/lib/features";
import { OrderDeliverables } from "@/components/dashboard/order-deliverables";

export function OverviewAuthed() {
  const { user } = useUser();
  const orders = useQuery(api.orders.listOrdersForUser, {});
  const latestFileOrder = orders?.find(
    (o) => o.status === "paid" && o.tier !== "extra_analysis"
  );

  return (
    <div>
      <Badge variant="eyebrow">DASHBOARD</Badge>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        Welcome back
        {user?.firstName ? (
          <>
            , <UnderlineHighlight>{user.firstName}</UnderlineHighlight>
          </>
        ) : (
          "."
        )}
      </h1>
      <p className="mt-3 text-muted-foreground">
        Pick up where you left off — or start something new below.
      </p>

      {/* Primary action, always first: make it obvious what to do next. */}
      <BrutalCard
        highlighted
        className="mt-8 flex flex-col gap-5 bg-brand/10 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7"
      >
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-foreground bg-brand">
            <FileUp className="size-6 text-brand-foreground" />
          </span>
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              Upload your resume &amp; analyze it
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Drop in a PDF or DOCX to get your interview score and see exactly
              what to fix — free.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              No resume yet?{" "}
              <Link
                href="/dashboard/build"
                className="font-semibold text-brand underline underline-offset-4 hover:no-underline"
              >
                Create one from scratch
              </Link>
            </p>
          </div>
        </div>
        <Button
          variant="pill"
          size="xl"
          className="shrink-0"
          render={<Link href="/dashboard/analyze" />}
        >
          <FileUp className="size-4" />
          Upload &amp; analyze
          <ArrowRight className="size-4" />
        </Button>
      </BrutalCard>

      {latestFileOrder && (
        <BrutalCard className="mt-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-foreground bg-brand">
                <FileText className="size-5 text-brand-foreground" />
              </span>
              <div>
                <h2 className="text-lg font-bold tracking-tight">
                  Your latest resume
                </h2>
                <p className="text-xs text-muted-foreground">
                  {TIERS[latestFileOrder.tier].name}
                </p>
              </div>
            </div>
            <Button
              variant="pill-outline"
              size="sm"
              className="shrink-0"
              render={<Link href="/dashboard/downloads" />}
            >
              All files
              <ArrowRight className="size-3.5" />
            </Button>
          </div>

          <div className="mt-4">
            {latestFileOrder.generationStartedAt ? (
              // Files ready → download buttons; still generating → spinner.
              <OrderDeliverables orderId={latestFileOrder._id} />
            ) : (
              // Paid but not generated yet — send them to answer the questions.
              <div className="flex flex-col gap-3 rounded-xl border-2 border-dashed border-foreground/20 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  You&apos;ve paid — answer a couple of quick questions to
                  generate your resume.
                </p>
                <Button
                  variant="pill"
                  size="sm"
                  className="shrink-0"
                  render={
                    <Link
                      href={`/dashboard/checkout/success?orderId=${latestFileOrder._id}`}
                    />
                  }
                >
                  <Sparkles className="size-3.5" />
                  Finish &amp; generate
                </Button>
              </div>
            )}
          </div>
        </BrutalCard>
      )}

      {/* Feature navigation: one card per feature, deep-linking to its tab. */}
      <section className="mt-10">
        <h2 className="text-lg font-bold tracking-tight">
          What do you want to do?
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.slug}
                href={feature.dashboardPath}
                className="group"
              >
                <BrutalCard className="flex h-full flex-col p-5 transition-transform group-hover:-translate-y-1">
                  <span className="flex size-10 items-center justify-center rounded-lg border-2 border-foreground bg-muted">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-3 text-base font-bold tracking-tight">
                    {feature.name}
                  </h3>
                  <p className="mt-1 flex-1 text-sm text-muted-foreground">
                    {feature.tagline}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                    Open
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </BrutalCard>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
