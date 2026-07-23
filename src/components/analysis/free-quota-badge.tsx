"use client";

import { useQuery } from "convex/react";

import { api } from "@convex/_generated/api";

/**
 * Live indicator of the signed-in user's remaining free analyses today. Reads
 * the quota under the Clerk userId — the same key analyses are consumed under
 * — so it always reflects reality. Renders nothing until signed in / loaded.
 */
export function FreeQuotaBadge() {
  const quota = useQuery(api.anonymous.getMyQuotaStatus, {});

  if (quota === undefined) {
    return (
      <span className="inline-flex h-8 items-center gap-2 rounded-full border border-foreground/15 bg-card px-3 text-sm text-muted-foreground">
        <span className="size-2 rounded-full bg-muted-foreground" />
        Checking free analyses…
      </span>
    );
  }

  if (quota === null) return null;

  const tone = quota.remaining > 0 ? "bg-success" : "bg-[#e5573f]";
  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-full border border-foreground/15 bg-card px-3 text-sm font-medium">
      <span className={`size-2 rounded-full ${tone}`} />
      {quota.remaining > 0
        ? `${quota.remaining} of ${quota.limit} free ${
            quota.limit === 1 ? "analysis" : "analyses"
          } left today`
        : "Daily free limit reached — resets tomorrow"}
    </span>
  );
}
