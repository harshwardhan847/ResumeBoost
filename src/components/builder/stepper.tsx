"use client";

import Link from "next/link";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { BUILD_STEPS, stepIndex, type BuildStepId } from "@/components/builder/steps-config";

export function Stepper({ current }: { current: BuildStepId }) {
  const currentIndex = stepIndex(current);

  return (
    <nav aria-label="Builder progress" className="w-full overflow-x-auto pb-2">
      <ol className="flex min-w-max items-start gap-1 sm:gap-2">
        {BUILD_STEPS.map((step, index) => {
          const isCurrent = step.id === current;
          const isDone = index < currentIndex;
          return (
            <li key={step.id} className="flex items-center gap-1 sm:gap-2">
              <Link
                href={`/dashboard/build/${step.id}`}
                className="group flex flex-col items-center gap-1.5"
                aria-current={isCurrent ? "step" : undefined}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-foreground text-xs font-bold transition-colors sm:size-9",
                    isCurrent && "bg-brand text-brand-foreground",
                    isDone && !isCurrent && "bg-foreground text-background",
                    !isCurrent && !isDone && "bg-card text-foreground/60"
                  )}
                >
                  {isDone ? <Check className="size-4" /> : index + 1}
                </span>
                <span
                  className={cn(
                    "hidden text-[0.65rem] font-medium tracking-wide whitespace-nowrap uppercase sm:block",
                    isCurrent ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {step.short}
                </span>
              </Link>
              {index < BUILD_STEPS.length - 1 && (
                <span
                  className={cn(
                    "mb-4 h-0.5 w-4 shrink-0 rounded-full sm:mb-5 sm:w-8",
                    isDone ? "bg-foreground" : "bg-foreground/15"
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
