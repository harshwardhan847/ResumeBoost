"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import {
  FileText,
  CreditCard,
  Download,
  Sparkles,
  Inbox,
  ExternalLink,
  Ticket,
} from "lucide-react";

import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { TIERS } from "@/lib/razorpay/pricing";
import { StatTile } from "@/components/dashboard/stat-tile";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";

/**
 * "Activity" tab: the at-a-glance stats and recent-activity feed that used to
 * live on the Overview tab. Overview is now just the welcome + primary action
 * + feature navigation; this tab holds the account data.
 */
export function ActivityAuthed() {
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
      <Badge variant="eyebrow">ACTIVITY</Badge>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        Your <UnderlineHighlight>activity.</UnderlineHighlight>
      </h1>
      <p className="mt-3 text-muted-foreground">
        A snapshot of your analyses, purchases, and downloads.
      </p>

      {fileOrders.length > 0 && (
        <BrutalCard
          highlighted
          className="mt-8 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-foreground bg-brand">
              <Download className="size-4 text-brand-foreground" />
            </span>
            <div>
              <p className="text-sm font-bold">Your optimized order</p>
              <p className="text-xs text-muted-foreground">
                {TIERS[fileOrders[0].tier].name} — open to finish or download.
              </p>
            </div>
          </div>
          <Button
            variant="pill"
            size="sm"
            render={
              <Link
                href={`/dashboard/checkout/success?orderId=${fileOrders[0]._id}`}
              />
            }
          >
            View files
          </Button>
        </BrutalCard>
      )}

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
                  {item.kind === "order" &&
                    item.status === "paid" &&
                    item.tier !== "extra_analysis" && (
                      <Button
                        variant="pill-outline"
                        size="sm"
                        render={
                          <Link
                            href={`/dashboard/checkout/success?orderId=${item.id}`}
                          />
                        }
                      >
                        <ExternalLink className="size-3.5" />
                        View files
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
