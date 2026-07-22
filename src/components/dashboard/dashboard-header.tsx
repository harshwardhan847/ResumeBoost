"use client";

import Link from "next/link";
import { Sparkles, FileUp, ExternalLink } from "lucide-react";
import { UserButton } from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import { isClerkConfigured } from "@/components/providers/app-providers";

/**
 * App-shell header for the signed-in dashboard. Deliberately does NOT reuse
 * the marketing `SiteHeader` — the dashboard is its own product surface, so
 * it carries no landing-page nav (Features / Pricing / FAQ), just the logo,
 * the primary "New analysis" action, a way back to the public site, and the
 * account menu.
 */
export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-foreground/10 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl border-2 border-foreground bg-brand">
            <Sparkles className="size-4 text-brand-foreground" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-bold tracking-tight">ResumeBoost</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/features"
            className="hidden items-center gap-1.5 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground sm:flex"
          >
            <ExternalLink className="size-3.5" />
            View site
          </Link>
          <Button variant="pill" render={<Link href="/analyze/upload" />}>
            <FileUp className="size-4" />
            New analysis
          </Button>
          {isClerkConfigured && <UserButton />}
        </div>
      </div>
    </header>
  );
}
