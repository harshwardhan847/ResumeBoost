"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";

import { isClerkConfigured } from "@/components/providers/app-providers";

/**
 * Sends signed-in users from the public landing page to their dashboard — the
 * app's home once you have an account. Marketing content pages (features,
 * pricing, FAQ) intentionally do NOT mount this, so they stay reachable and
 * indexable. No-op when Clerk isn't configured (the anonymous free flow).
 */
export function RedirectIfSignedIn({ to = "/dashboard" }: { to?: string }) {
  if (!isClerkConfigured) return null;
  return <RedirectInner to={to} />;
}

function RedirectInner({ to }: { to: string }) {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (isLoaded && isSignedIn) router.replace(to);
  }, [isLoaded, isSignedIn, router, to]);

  return null;
}
