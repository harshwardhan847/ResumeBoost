import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

import { FREE_DAILY_ANALYSIS_LIMIT } from "../src/lib/constants";
import { todayInIST } from "../src/lib/date";

/**
 * `key` is the anonId before sign-in and the Clerk userId after (see
 * users.mergeAnonymousHistory), so the free-tier cap follows whichever
 * identity currently owns the usage history.
 */

function quotaFor(count: number) {
  return {
    used: count,
    limit: FREE_DAILY_ANALYSIS_LIMIT,
    remaining: Math.max(FREE_DAILY_ANALYSIS_LIMIT - count, 0),
    allowed: count < FREE_DAILY_ANALYSIS_LIMIT,
  };
}

export const getQuotaStatus = query({
  args: { key: v.string() },
  handler: async (ctx, { key }) => {
    const date = todayInIST();
    const row = await ctx.db
      .query("dailyUsage")
      .withIndex("by_key_and_date", (q) => q.eq("key", key).eq("date", date))
      .unique();
    return quotaFor(row?.count ?? 0);
  },
});

/**
 * Today's free-analysis quota for the signed-in user. Analyses are consumed
 * under the Clerk userId (see actions/analyze.ts), so the UI MUST read the
 * quota under that same key — reading an anon key would always show a full
 * allowance. Returns null when not signed in.
 */
export const getMyQuotaStatus = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const date = todayInIST();
    const row = await ctx.db
      .query("dailyUsage")
      .withIndex("by_key_and_date", (q) =>
        q.eq("key", identity.subject).eq("date", date)
      )
      .unique();
    return quotaFor(row?.count ?? 0);
  },
});

/**
 * Atomically checks and consumes one unit of free-tier quota. Convex
 * mutations are serializable, so the read-then-write here is race-free even
 * under concurrent requests for the same key.
 */
export const consumeQuota = mutation({
  args: { key: v.string() },
  handler: async (ctx, { key }) => {
    const date = todayInIST();
    const row = await ctx.db
      .query("dailyUsage")
      .withIndex("by_key_and_date", (q) => q.eq("key", key).eq("date", date))
      .unique();

    const used = row?.count ?? 0;
    if (used >= FREE_DAILY_ANALYSIS_LIMIT) {
      return { allowed: false as const, remaining: 0 };
    }

    if (row) {
      await ctx.db.patch(row._id, { count: used + 1 });
    } else {
      await ctx.db.insert("dailyUsage", { key, date, count: 1 });
    }

    return {
      allowed: true as const,
      remaining: FREE_DAILY_ANALYSIS_LIMIT - (used + 1),
    };
  },
});
