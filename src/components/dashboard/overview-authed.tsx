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

export function OverviewAuthed() {
  const { user } = useUser();
  const analyses = useQuery(api.analyses.listMyAnalyses, {});
  const orders = useQuery(api.orders.listOrdersForUser, {});

  const paidOrders = orders?.filter((o) => o.status === "paid") ?? [];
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

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          icon={FileText}
          label="Analyses run"
          value={analyses?.length}
          hint="Free resume analyses you've run"
        />
        <StatTile
          icon={CreditCard}
          label="Paid orders"
          value={paidOrders.length}
          hint="Completed purchases"
        />
        <StatTile
          icon={Download}
          label="Files available"
          value={paidOrders.length}
          hint="Paid orders with downloads unlocked"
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
                      render={<Link href={`/analyze/${item.id}`} />}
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
