"use client";

import { useAnonId } from "@/hooks/use-anon-id";
import { useFreeQuota } from "@/hooks/use-free-quota";

/** Small live indicator of remaining free analyses for the current session. */
export function FreeQuotaBadge() {
  const anonId = useAnonId();
  const quota = useFreeQuota(anonId);

  if (!quota) {
    return (
      <span className="inline-flex h-8 items-center gap-2 rounded-full border border-foreground/15 bg-card px-3 text-sm text-muted-foreground">
        <span className="size-2 rounded-full bg-muted-foreground" />
        Checking free analyses…
      </span>
    );
  }

  const tone = quota.remaining > 0 ? "bg-success" : "bg-[#e5573f]";
  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-full border border-foreground/15 bg-card px-3 text-sm font-medium">
      <span className={`size-2 rounded-full ${tone}`} />
      {quota.remaining > 0
        ? `${quota.remaining} of ${quota.limit} free analyses left today`
        : "Daily free limit reached — resets tomorrow"}
    </span>
  );
}
