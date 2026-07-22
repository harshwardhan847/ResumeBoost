import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";

/** Shared "nothing here yet" state with a CTA back to /analyze. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel = "Analyze a resume",
  ctaHref = "/analyze",
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <BrutalCard className="flex flex-col items-center gap-3 p-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-full border-2 border-foreground bg-muted">
        <Icon className="size-5" />
      </span>
      <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      <Button variant="pill" className="mt-2" render={<Link href={ctaHref} />}>
        {ctaLabel}
      </Button>
    </BrutalCard>
  );
}
