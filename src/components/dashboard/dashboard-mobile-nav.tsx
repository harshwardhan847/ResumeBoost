"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Menu, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";

/**
 * Mobile navigation for the dashboard: a hamburger button (shown only below
 * `lg`) that opens the SAME vertical sidebar as a slide-in left drawer — no
 * separate top tab bar. Tapping any nav link closes the drawer (the click
 * bubbles up to the wrapper), and route changes close it too.
 */
export function DashboardMobileNav() {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

  // Close the drawer whenever the route changes.
  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open menu"
          />
        }
      >
        <Menu className="size-5" />
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/40 duration-150 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 lg:hidden" />
        <DialogPrimitive.Popup className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[82vw] flex-col border-r-2 border-foreground bg-background p-4 duration-150 outline-none data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left lg:hidden">
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard"
              className="flex items-center gap-2"
              onClick={() => setOpen(false)}
            >
              <span className="flex size-9 items-center justify-center rounded-xl border-2 border-foreground bg-brand">
                <Sparkles
                  className="size-4 text-brand-foreground"
                  strokeWidth={2.5}
                />
              </span>
              <span className="text-lg font-bold tracking-tight">
                ResumeBoost
              </span>
            </Link>
            <DialogPrimitive.Close
              render={
                <Button variant="ghost" size="icon-sm" aria-label="Close menu" />
              }
            >
              <X className="size-4" />
            </DialogPrimitive.Close>
          </div>

          {/* Any link tap bubbles here and closes the drawer. */}
          <div className="mt-6" onClick={() => setOpen(false)}>
            <DashboardSidebar />
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
