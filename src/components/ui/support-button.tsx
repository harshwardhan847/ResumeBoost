import { LifeBuoy } from "lucide-react";

function SupportButton() {
  return (
    <button
      type="button"
      data-slot="support-button"
      className="fixed right-5 bottom-5 z-50 inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background shadow-hard transition-transform hover:-translate-y-0.5"
    >
      <LifeBuoy className="size-4" />
      Support
    </button>
  );
}

export { SupportButton };
