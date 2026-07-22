"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Menu, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Mobile menu for the marketing header. The desktop nav is `hidden md:flex`,
 * so below `md` this hamburger opens a slide-in drawer with the same links
 * plus a sign-in shortcut — otherwise those pages are unreachable on a phone.
 */
export function SiteMobileNav({
  links,
}: {
  links: { href: string; label: string }[];
}) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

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
            className="md:hidden"
            aria-label="Open menu"
          />
        }
      >
        <Menu className="size-5" />
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/40 duration-150 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 md:hidden" />
        <DialogPrimitive.Popup className="fixed inset-y-0 right-0 z-50 flex w-72 max-w-[82vw] flex-col border-l-2 border-foreground bg-background p-4 duration-150 outline-none data-open:animate-in data-open:slide-in-from-right data-closed:animate-out data-closed:slide-out-to-right md:hidden">
          <div className="flex items-center justify-between">
            <Link
              href="/"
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

          <nav className="mt-6 flex flex-col gap-1" onClick={() => setOpen(false)}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl border-2 border-transparent px-4 py-2.5 text-base font-semibold text-foreground/80 transition-colors hover:border-foreground/20 hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/sign-in"
              className="mt-2 rounded-xl border-2 border-transparent px-4 py-2.5 text-base font-semibold text-foreground/80 transition-colors hover:border-foreground/20 hover:bg-muted hover:text-foreground"
            >
              Sign in
            </Link>
          </nav>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
