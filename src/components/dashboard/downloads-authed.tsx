"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import { Download, Clock, Sparkles } from "lucide-react";

import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { TIERS } from "@/lib/razorpay/pricing";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { OrderDeliverables } from "@/components/dashboard/order-deliverables";
import { checkoutHref } from "@/lib/checkout-url";

export function DownloadsAuthed() {
  const orders = useQuery(api.orders.listOrdersForUser, {});
  // Credit purchases aren't downloadable files — they live in Payments.
  const fileOrders = orders?.filter((o) => o.tier !== "extra_analysis");

  return (
    <div>
      <Badge variant="eyebrow">DOWNLOADS</Badge>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        Your purchased <UnderlineHighlight>files.</UnderlineHighlight>
      </h1>
      <p className="mt-3 text-muted-foreground">
        Optimized resumes, cover letters, and LinkedIn content for every paid
        order.
      </p>

      <div className="mt-8 space-y-6">
        {orders === undefined && (
          <div className="space-y-3">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        )}

        {fileOrders && fileOrders.length === 0 && (
          <EmptyState
            icon={Download}
            title="No purchases yet"
            description="Analyze a resume and buy an optimization package to unlock downloadable files here."
            ctaLabel="Analyze a resume"
          />
        )}

        {fileOrders &&
          fileOrders.length > 0 &&
          fileOrders.map((order) => (
            <BrutalCard key={order._id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">{TIERS[order.tier].name}</p>
                  <p className="text-xs text-muted-foreground">
                    Ordered{" "}
                    {format(new Date(order._creationTime), "d MMM yyyy")}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="mt-4">
                {order.status === "paid" ? (
                  order.generationStartedAt ? (
                    <OrderDeliverables orderId={order._id} />
                  ) : (
                    // Paid but the user hasn't answered the questions /
                    // triggered generation yet — send them to finish.
                    <div className="flex flex-col gap-3 rounded-xl border-2 border-dashed border-foreground/20 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-muted-foreground">
                        You&apos;ve paid — answer a couple of quick questions to
                        generate your files.
                      </p>
                      <Button
                        variant="pill"
                        size="sm"
                        render={
                          <Link
                            href={`/dashboard/checkout/success?orderId=${order._id}`}
                          />
                        }
                      >
                        <Sparkles className="size-3.5" />
                        Finish &amp; generate
                      </Button>
                    </div>
                  )
                ) : order.status === "created" ? (
                  <div className="flex items-center gap-2 rounded-xl border-2 border-dashed border-foreground/20 p-4 text-sm text-muted-foreground">
                    <Clock className="size-4" />
                    Payment not confirmed yet — this updates automatically.
                  </div>
                ) : (
                  <div className="rounded-xl border-2 border-dashed border-foreground/20 p-4 text-sm text-muted-foreground">
                    This order didn&apos;t complete
                    {order.status === "failed" ? " (payment failed)" : " (refunded)"}
                    . No files were generated.
                  </div>
                )}
              </div>

              {order.status !== "paid" && (
                <div className="mt-3">
                  <Button
                    variant="pill-outline"
                    size="sm"
                    render={
                      <Link
                        href={checkoutHref(order.analysisId ?? null, {
                          intro: true,
                        })}
                      />
                    }
                  >
                    Try again
                  </Button>
                </div>
              )}
            </BrutalCard>
          ))}
      </div>
    </div>
  );
}
