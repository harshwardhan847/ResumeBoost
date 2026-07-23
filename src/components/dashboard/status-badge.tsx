import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Status =
  | "pending"
  | "complete"
  | "error"
  | "created"
  | "paid"
  | "failed"
  | "refunded";

const STATUS_META: Record<
  Status,
  { label: string; variant: "success" | "brand" | "outline" | "destructive" }
> = {
  pending: { label: "Analyzing", variant: "brand" },
  complete: { label: "Complete", variant: "success" },
  error: { label: "Error", variant: "destructive" },
  created: { label: "Payment pending", variant: "outline" },
  paid: { label: "Paid", variant: "success" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "outline" },
};

/** Status pill shared by analyses (pending/complete/error) and orders
 * (created/paid/failed/refunded). */
export function StatusBadge({
  status,
  className,
}: {
  status: Status;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <Badge variant={meta.variant} className={cn(className)}>
      {meta.label}
    </Badge>
  );
}
