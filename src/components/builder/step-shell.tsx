import * as React from "react";
import { ArrowLeft, ArrowRight, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Shared chrome for a wizard step: eyebrow + heading + description, the
 * step's fields, and a Back / Save & continue footer. Rendered inside each
 * step's own <form> so the "continue" button can be a submit button.
 */
export function StepShell({
  eyebrow,
  icon: Icon,
  title,
  description,
  children,
  onBack,
  backDisabled = false,
  continueLabel = "Save & continue",
  continueDisabled = false,
  continuePending = false,
  hideContinue = false,
  footerExtra,
}: {
  eyebrow: string;
  icon?: LucideIcon;
  title: string;
  description?: string;
  children: React.ReactNode;
  onBack?: () => void;
  backDisabled?: boolean;
  continueLabel?: string;
  continueDisabled?: boolean;
  continuePending?: boolean;
  hideContinue?: boolean;
  footerExtra?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-start gap-4">
        {Icon && (
          <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl border-2 border-foreground bg-brand sm:flex">
            <Icon className="size-5 text-brand-foreground" strokeWidth={2.25} />
          </span>
        )}
        <div>
          <Badge variant="eyebrow">{eyebrow}</Badge>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {description && (
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 space-y-6">{children}</div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 pt-6">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onBack}
          disabled={!onBack || backDisabled}
        >
          <ArrowLeft data-icon="inline-start" />
          Back
        </Button>
        <div className="flex items-center gap-3">
          {footerExtra}
          {!hideContinue && (
            <Button
              type="submit"
              variant="pill"
              size="lg"
              disabled={continueDisabled || continuePending}
            >
              {continueLabel}
              {!continuePending && <ArrowRight data-icon="inline-end" />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
