"use client";

import { ConvexProvider } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { ClerkProvider, useAuth } from "@clerk/nextjs";

import { convexClient } from "@/lib/convex-client";
import { AnonSessionInit } from "@/components/providers/anon-session-init";
import {
  AnonMergeOnSignIn,
  PostHogIdentify,
} from "@/components/providers/anon-merge-on-sign-in";

const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

/**
 * Wraps the app in Convex + (optionally) Clerk. Auth is only required at
 * checkout/download, and the free analysis flow must work with NO Clerk keys
 * configured — so when the publishable key is absent we fall back to a plain
 * ConvexProvider (unauthenticated). The env var is inlined at build time, so
 * this branch is statically resolved.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  if (clerkPublishableKey) {
    return (
      <ClerkProvider publishableKey={clerkPublishableKey}>
        <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
          <AnonSessionInit />
          <PostHogIdentify />
          <AnonMergeOnSignIn />
          {children}
        </ConvexProviderWithClerk>
      </ClerkProvider>
    );
  }

  return (
    <ConvexProvider client={convexClient}>
      <AnonSessionInit />
      {children}
    </ConvexProvider>
  );
}

export const isClerkConfigured = Boolean(clerkPublishableKey);
