"use client";

import { useQuery } from "convex/react";
import { ArrowRight, Download, FileText, Mail, Loader2, Contact } from "lucide-react";
import posthog from "posthog-js";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const ASSET_LABELS: Record<string, { label: string; icon: typeof FileText }> = {
  resume_pdf: { label: "Resume (PDF)", icon: FileText },
  resume_docx: { label: "Resume (DOCX)", icon: FileText },
  cover_letter_pdf: { label: "Cover letter (PDF)", icon: Mail },
  cover_letter_docx: { label: "Cover letter (DOCX)", icon: Mail },
};

/** Renders the downloadable assets + generated text content for one paid
 * order. Fetches its own deliverables so the parent list doesn't have to. */
export function OrderDeliverables({ orderId }: { orderId: Id<"orders"> }) {
  const deliverables = useQuery(api.generatedContent.getOrderDeliverables, {
    orderId,
  });

  if (deliverables === undefined) {
    return <Skeleton className="h-24 w-full rounded-xl" />;
  }

  if (deliverables === null || deliverables.assets.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-xl border-2 border-dashed border-foreground/20 p-4 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Generating your files — this updates automatically once they&apos;re
        ready.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {typeof deliverables.afterScore === "number" && (
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-muted-foreground">
            Interview score:
          </span>
          {typeof deliverables.beforeScore === "number" && (
            <>
              <span className="font-bold text-[#e5573f]">
                {deliverables.beforeScore}
              </span>
              <ArrowRight className="size-4 text-muted-foreground" />
            </>
          )}
          <span className="font-bold text-brand">{deliverables.afterScore}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {deliverables.assets.map((asset) => {
          const meta = ASSET_LABELS[asset.kind] ?? {
            label: asset.kind,
            icon: FileText,
          };
          const Icon = meta.icon;
          return (
            <BrutalCard
              key={asset._id}
              className="flex items-center justify-between p-3"
            >
              <span className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border-2 border-foreground bg-brand">
                  <Icon className="size-4 text-brand-foreground" />
                </span>
                <span className="text-sm font-semibold">{meta.label}</span>
              </span>
              {asset.url && (
                <Button
                  variant="pill-outline"
                  size="sm"
                  onClick={() =>
                    posthog.capture("resume_downloaded", {
                      asset_kind: asset.kind,
                    })
                  }
                  render={<a href={asset.url} download />}
                >
                  <Download className="size-3.5" />
                  Download
                </Button>
              )}
            </BrutalCard>
          );
        })}
      </div>

      {deliverables.coverLetter && (
        <details className="rounded-xl border-2 border-foreground/15 p-4">
          <summary
            className="flex cursor-pointer items-center gap-2 text-sm font-semibold"
            onClick={() => posthog.capture("cover_letter_viewed")}
          >
            <Mail className="size-4 text-brand" /> Cover letter text
          </summary>
          <p className="mt-3 text-sm whitespace-pre-wrap text-foreground/90">
            {deliverables.coverLetter.content}
          </p>
        </details>
      )}

      {deliverables.linkedin && (
        <details className="rounded-xl border-2 border-foreground/15 p-4">
          <summary
            className="flex cursor-pointer items-center gap-2 text-sm font-semibold"
            onClick={() => posthog.capture("linkedin_content_viewed")}
          >
            <Contact className="size-4 text-brand" /> LinkedIn content
          </summary>
          <div className="mt-3 space-y-2 text-sm">
            <p>
              <span className="font-semibold">Headline: </span>
              {deliverables.linkedin.headline}
            </p>
            <p className="whitespace-pre-wrap">
              <span className="font-semibold">About: </span>
              {deliverables.linkedin.about}
            </p>
            <p>
              <span className="font-semibold">Skills: </span>
              {deliverables.linkedin.skills.join(", ")}
            </p>
            <p className="whitespace-pre-wrap">
              <span className="font-semibold">Summary: </span>
              {deliverables.linkedin.summary}
            </p>
          </div>
        </details>
      )}
    </div>
  );
}
