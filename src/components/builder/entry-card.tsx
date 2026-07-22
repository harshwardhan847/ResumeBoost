import * as React from "react";
import { Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/** Bordered sub-card for one repeatable entry (an experience, project, ...). */
export function EntryCard({
  title,
  onRemove,
  removeLabel = "Remove",
  className,
  children,
}: {
  title: string;
  onRemove: () => void;
  removeLabel?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border-2 border-foreground/15 bg-background/40 p-4 sm:p-5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold tracking-tight">{title}</p>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          aria-label={removeLabel}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 />
        </Button>
      </div>
      <div className="mt-4 space-y-4">{children}</div>
    </div>
  );
}
