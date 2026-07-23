"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import { Clock, ExternalLink, Sparkles } from "lucide-react";

import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { checkoutHref } from "@/lib/checkout-url";

export function HistoryAuthed() {
  const analyses = useQuery(api.analyses.listMyAnalyses, {});

  return (
    <div>
      <Badge variant="eyebrow">HISTORY</Badge>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        Your analysis <UnderlineHighlight>history.</UnderlineHighlight>
      </h1>
      <p className="mt-3 text-muted-foreground">
        Every resume you&apos;ve analyzed, with its interview score and full
        report.
      </p>

      <div className="mt-8">
        {analyses === undefined && (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        )}

        {analyses && analyses.length === 0 && (
          <EmptyState
            icon={Clock}
            title="No analyses yet"
            description="Upload a resume to get instant scoring on interview-readiness, ATS compatibility, and more."
          />
        )}

        {analyses && analyses.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Interview score</TableHead>
                <TableHead className="text-right">Report</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {analyses.map((analysis) => (
                <TableRow key={analysis._id}>
                  <TableCell>
                    {format(new Date(analysis._creationTime), "d MMM yyyy")}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={analysis.status} />
                  </TableCell>
                  <TableCell>
                    {analysis.scores ? (
                      <span className="font-semibold">
                        {analysis.scores.interview}
                        <span className="text-muted-foreground"> / 100</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="pill-outline"
                        size="sm"
                        disabled={analysis.status !== "complete"}
                        render={
                          <Link href={`/dashboard/analysis/${analysis._id}`} />
                        }
                      >
                        <ExternalLink className="size-3.5" />
                        View
                      </Button>
                      {analysis.status === "complete" && (
                        <Button
                          variant="pill"
                          size="sm"
                          render={
                            <Link
                              href={checkoutHref(analysis._id, { intro: true })}
                            />
                          }
                        >
                          <Sparkles className="size-3.5" />
                          Optimize
                        </Button>
                      )}
                    </div>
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
