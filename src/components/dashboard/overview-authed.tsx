"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import {
  FileText,
  CreditCard,
  Download,
  Sparkles,
  Inbox,
  ExternalLink,
  FileUp,
  ArrowRight,
  Ticket,
} from "lucide-react";

import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { TIERS } from "@/lib/razorpay/pricing";
import { FEATURES } from "@/lib/features";
import { StatTile } from "@/components/dashboard/stat-tile";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";

export function OverviewAuthed() {
  const { user } = useUser();
  const analyses = useQuery(api.analyses.listMyAnalyses, {});
  const orders = useQuery(api.orders.listOrdersForUser, {});
  const credits = useQuery(api.credits.getMyAnalysisCredits, {});

  const paidOrders = orders?.filter((o) => o.status === "paid") ?? [];
  // Only optimization orders produce downloadable files.
  const fileOrders = paidOrders.filter((o) => o.tier !== "extra_analysis");
  const loading = analyses === undefined || orders === undefined;

  const activity = loading
    ? undefined
    : [
        ...analyses.map((a) => ({
          kind: "analysis" as const,
          id: a._id,
          time: a._creationTime,
          status: a.status,
        })),
        ...orders.map((o) => ({
          kind: "order" as const,
          id: o._id,
          time: o._creationTime,
          status: o.status,
          tier: o.tier,
        })),
      ]
        .sort((a, b) => b.time - a.time)
        .slice(0, 6);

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
        Here&apos;s a snapshot of your analyses, purchases, and downloads.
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
          </div>
        </div>
        <Button
          variant="pill"
          size="xl"
          className="shrink-0"
          render={<Link href="/analyze/upload" />}
        >
          <FileUp className="size-4" />
          Upload &amp; analyze
          <ArrowRight className="size-4" />
        </Button>
      </BrutalCard>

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

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          icon={FileText}
          label="Analyses run"
          value={analyses?.length}
          hint="Resume analyses you've run"
        />
        <StatTile
          icon={Download}
          label="Files available"
          value={fileOrders.length}
          hint="Paid orders with downloads unlocked"
        />
        <StatTile
          icon={CreditCard}
          label="Paid orders"
          value={paidOrders.length}
          hint="Completed purchases"
        />
        <StatTile
          icon={Ticket}
          label="Analysis credits"
          value={credits}
          hint="Extra analyses you've purchased"
        />
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-bold tracking-tight">Recent activity</h2>

        {loading && (
          <div className="mt-4 space-y-3">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        )}

        {!loading && activity && activity.length === 0 && (
          <div className="mt-4">
            <EmptyState
              icon={Inbox}
              title="No activity yet"
              description="Analyze a resume for free to get your first score and see it show up here."
            />
          </div>
        )}

        {!loading && activity && activity.length > 0 && (
          <div className="mt-4 space-y-3">
            {activity.map((item) => (
              <BrutalCard
                key={`${item.kind}-${item.id}`}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-foreground bg-muted">
                    {item.kind === "analysis" ? (
                      <Sparkles className="size-4" />
                    ) : (
                      <CreditCard className="size-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">
                      {item.kind === "analysis"
                        ? "Resume analysis"
                        : `Order · ${TIERS[item.tier].name}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(item.time), "d MMM yyyy")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={item.status} />
                  {item.kind === "analysis" && (
                    <Button
                      variant="pill-outline"
                      size="sm"
                      render={<Link href={`/dashboard/analysis/${item.id}`} />}
                    >
                      <ExternalLink className="size-3.5" />
                      View report
                    </Button>
                  )}
                </div>
              </BrutalCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
