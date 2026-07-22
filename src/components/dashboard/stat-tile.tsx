import type { LucideIcon } from "lucide-react";

import { BrutalCard } from "@/components/ui/brutal-card";
import { Skeleton } from "@/components/ui/skeleton";

/** A single quick-stat tile used on the dashboard overview. */
export function StatTile({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string | undefined;
  hint?: string;
}) {
  return (
    <BrutalCard className="p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-foreground bg-brand">
          <Icon className="size-4 text-brand-foreground" />
        </span>
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
      </div>
      <div className="mt-3">
        {value === undefined ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <p className="text-3xl font-bold tracking-tight">{value}</p>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </BrutalCard>
  );
}
