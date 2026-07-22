"use server";

import { cookies } from "next/headers";

import {
  ANON_COOKIE_MAX_AGE,
  ANON_COOKIE_NAME,
  createSignedAnonId,
  verifySignedAnonId,
} from "@/lib/anon-cookie";

/**
 * Ensures the anonymous session cookie exists and is validly signed,
 * creating one if needed, and returns the raw (unsigned) anonId.
 *
 * This runs as a Server Action rather than in middleware/proxy: Next.js
 * 16.2.11's Proxy file convention did not execute in dev under either the
 * Turbopack or webpack dev bundler in this environment (verified directly —
 * no console output, no header/cookie side effects from a minimal repro),
 * so per-request cookie issuance was moved here instead of depending on it.
 */
export async function ensureAnonSession(): Promise<string> {
  const store = await cookies();
  const existing = store.get(ANON_COOKIE_NAME)?.value;
  const verified = await verifySignedAnonId(existing);
  if (verified) {
    return verified;
  }

  const signed = await createSignedAnonId();
  const [id] = signed.split(".");
  store.set(ANON_COOKIE_NAME, signed, {
    maxAge: ANON_COOKIE_MAX_AGE,
    httpOnly: false,
    sameSite: "lax",
    path: "/",
  });
  return id;
}
