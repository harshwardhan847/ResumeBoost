import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

function IconTile({
  icon: Icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <div
      data-slot="icon-tile"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-foreground bg-brand",
        className
      )}
    >
      <Icon className="size-5 text-brand-foreground" strokeWidth={2.25} />
    </div>
  );
}

export { IconTile };
