"use client";

import { useEffect, useRef } from "react";
import { useAuth, useUser } from "@clerk/nextjs";
import posthog from "posthog-js";
import { useConvexAuth, useMutation } from "convex/react";

import { api } from "@convex/_generated/api";
import { ANON_COOKIE_NAME } from "@/lib/anon-cookie";

function readSignedAnonCookie(): string | null {
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${ANON_COOKIE_NAME}=([^;]*)`)
  );
  return match ? decodeURIComponent(match[1]) : null;
}

export function PostHogIdentify() {
  const { isLoaded, user } = useUser();
  const identifiedUserId = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;

    const userId = user?.id ?? null;
    if (userId === identifiedUserId.current) return;

    if (identifiedUserId.current) {
      posthog.reset();
    }

    if (userId && user) {
      posthog.identify(userId, {
        email: user.primaryEmailAddress?.emailAddress,
        first_name: user.firstName ?? undefined,
        last_name: user.lastName ?? undefined,
      });
    }

    identifiedUserId.current = userId;
  }, [isLoaded, user]);

  return null;
}

/**
 * On the transition to signed-in, claims the anonymous session's uploads /
 * analyses for the account (once per user per browser, guarded by a
 * localStorage flag). Passes the FULL signed cookie so Convex can verify the
 * HMAC server-side — a client can't forge someone else's anonId.
 */
export function AnonMergeOnSignIn() {
  const { userId } = useAuth();
  const { user } = useUser();
  // Gate on Convex's own auth state, not Clerk's isSignedIn: Clerk flips
  // signed-in before the Convex client has fetched/validated the JWT, so
  // firing the mutations on isSignedIn races ahead of getUserIdentity() and
  // throws "Not authenticated". isAuthenticated is true only once Convex holds
  // a valid token.
  const { isAuthenticated } = useConvexAuth();
  const ensureUser = useMutation(api.users.ensureUser);
  const mergeAnonymousHistory = useMutation(api.users.mergeAnonymousHistory);
  const ran = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !userId || ran.current) return;

    const flagKey = `rb_merged_${userId}`;
    if (localStorage.getItem(flagKey)) return;

    const signedAnonId = readSignedAnonCookie();
    if (!signedAnonId) return;

    ran.current = true;
    const email = user?.primaryEmailAddress?.emailAddress ?? "";

    void (async () => {
      try {
        await ensureUser({ email });
        await mergeAnonymousHistory({ signedAnonId });
        localStorage.setItem(flagKey, "1");
      } catch (err) {
        // Non-fatal: history merge can be retried on the next load.
        ran.current = false;
        console.error("Anonymous history merge failed:", err);
      }
    })();
  }, [isAuthenticated, userId, user, ensureUser, mergeAnonymousHistory]);

  return null;
}
