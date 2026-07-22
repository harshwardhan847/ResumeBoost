import * as React from "react";

import { cn } from "@/lib/utils";

function BrutalCard({
  className,
  highlighted = false,
  ...props
}: React.ComponentProps<"div"> & { highlighted?: boolean }) {
  return (
    <div
      data-slot="brutal-card"
      className={cn(
        "rounded-2xl border-2 border-foreground bg-card text-card-foreground shadow-hard",
        highlighted && "border-[3px] shadow-hard-lg",
        className
      )}
      {...props}
    />
  );
}

export { BrutalCard };
