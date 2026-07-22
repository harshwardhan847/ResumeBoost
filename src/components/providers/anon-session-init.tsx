"use client";

import { useAnonId } from "@/hooks/use-anon-id";

/** Mounted once in the root layout so an anonymous session exists as soon as
 * the app loads, not only once a user reaches a quota-gated page. */
export function AnonSessionInit() {
  useAnonId();
  return null;
}
