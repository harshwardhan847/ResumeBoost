"use client";

import { useQuery } from "convex/react";
import { format } from "date-fns";
import { CreditCard } from "lucide-react";

import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TIERS } from "@/lib/razorpay/pricing";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";

export function PaymentsAuthed() {
  const orders = useQuery(api.orders.listOrdersForUser, {});

  return (
    <div>
      <Badge variant="eyebrow">PAYMENTS</Badge>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        Your payment <UnderlineHighlight>history.</UnderlineHighlight>
      </h1>
      <p className="mt-3 text-muted-foreground">
        Every order you&apos;ve placed, with its tier, amount, and status.
      </p>

      <div className="mt-8">
        {orders === undefined && (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        )}

        {orders && orders.length === 0 && (
          <EmptyState
            icon={CreditCard}
            title="No payments yet"
            description="Purchase a resume optimization package to see your payment history here."
          />
        )}

        {orders && orders.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Package</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell>
                    {format(new Date(order._creationTime), "d MMM yyyy")}
                  </TableCell>
                  <TableCell className="font-medium">
                    {TIERS[order.tier].name}
                  </TableCell>
                  <TableCell>₹{order.amount / 100}</TableCell>
                  <TableCell className="text-right">
                    <StatusBadge status={order.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
