"use client";

import { useQuery } from "convex/react";

import { api } from "@convex/_generated/api";

/**
 * Free-tier quota status for the given identity key (anonId pre-auth,
 * Clerk userId post-auth). Pass null while the key isn't known yet — the
 * query is skipped rather than fired with a bogus argument.
 */
export function useFreeQuota(key: string | null) {
  return useQuery(api.anonymous.getQuotaStatus, key ? { key } : "skip");
}
