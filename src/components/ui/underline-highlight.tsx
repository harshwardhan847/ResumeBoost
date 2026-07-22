import * as React from "react";

import { cn } from "@/lib/utils";

function UnderlineHighlight({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 200 14"
        preserveAspectRatio="none"
        className="absolute -bottom-1 left-0 h-[0.3em] w-full text-brand"
      >
        <path
          d="M2 9 Q 20 3, 40 8 T 80 7 T 120 9 T 160 6 T 198 8"
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export { UnderlineHighlight };
