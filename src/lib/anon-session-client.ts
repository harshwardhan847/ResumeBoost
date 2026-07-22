"use client";

import { ensureAnonSession } from "@/app/actions/anon";
import { ANON_COOKIE_NAME } from "@/lib/anon-cookie";

function readAnonIdFromCookie(): string | null {
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${ANON_COOKIE_NAME}=([^;]*)`)
  );
  if (!match) return null;
  return decodeURIComponent(match[1]).split(".")[0] ?? null;
}

// Module-level cache so concurrent useAnonId() callers on the same page load
// (header, quota badge, upload page, ...) share one in-flight session-creation
// call instead of racing to each mint their own anonId.
let sessionPromise: Promise<string> | null = null;

export function getAnonSession(): Promise<string> {
  const existing = readAnonIdFromCookie();
  if (existing) return Promise.resolve(existing);
  if (!sessionPromise) {
    sessionPromise = ensureAnonSession();
  }
  return sessionPromise;
}
