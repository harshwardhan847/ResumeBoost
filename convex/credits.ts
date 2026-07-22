import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Paid analysis credits. A user who has used their 3 free daily analyses can
 * buy more (the "extra_analysis" order tier); each purchase grants one credit
 * here, and the analyze pipeline consumes one when the free allowance is spent.
 * Credits do NOT expire with the daily reset — they're a paid balance.
 */

/** Remaining paid analysis credits for the signed-in user (0 if none). */
export const getMyAnalysisCredits = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;
    const row = await ctx.db
      .query("analysisCredits")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .unique();
    return row?.remaining ?? 0;
  },
});

/** Adds credits to a user's balance. Called from orders.markPaid on payment. */
export const grantAnalysisCredit = internalMutation({
  args: { userId: v.string(), count: v.number() },
  handler: async (ctx, { userId, count }) => {
    const row = await ctx.db
      .query("analysisCredits")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (row) {
      await ctx.db.patch(row._id, {
        remaining: row.remaining + count,
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("analysisCredits", {
        userId,
        remaining: count,
        updatedAt: Date.now(),
      });
    }
  },
});

/**
 * Atomically consumes one credit if available. Convex mutations are
 * serializable, so this is race-free even under concurrent analyses.
 */
export const consumeAnalysisCredit = internalMutation({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const row = await ctx.db
      .query("analysisCredits")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (!row || row.remaining <= 0) return { allowed: false as const };
    await ctx.db.patch(row._id, {
      remaining: row.remaining - 1,
      updatedAt: Date.now(),
    });
    return { allowed: true as const };
  },
});
