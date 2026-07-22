import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

import { verifySignedAnonId } from "../src/lib/anon-cookie";

/** Ensures a users row exists for the currently-authenticated Clerk user. */
export const ensureUser = mutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const clerkUserId = identity.subject;

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();
    if (existing) return existing._id;

    return await ctx.db.insert("users", {
      clerkUserId,
      email,
      mergedAnonIds: [],
      createdAt: Date.now(),
    });
  },
});

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", identity.subject))
      .unique();
  },
});

/**
 * Claims an anonymous session's history for the signed-in user. The signed
 * cookie value (`<id>.<hmac>`) is passed so we can verify it server-side —
 * this prevents a client from claiming someone else's anonId. Idempotent:
 * anonIds already recorded in mergedAnonIds are skipped.
 */
export const mergeAnonymousHistory = mutation({
  args: { signedAnonId: v.string() },
  handler: async (ctx, { signedAnonId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const clerkUserId = identity.subject;

    const anonId = await verifySignedAnonId(signedAnonId);
    if (!anonId) throw new Error("Invalid anonymous session signature");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();
    if (!user) throw new Error("User row missing — call ensureUser first");
    if (user.mergedAnonIds.includes(anonId)) return { merged: false };

    // Re-key every anonymous row this session owns onto the user.
    const uploads = await ctx.db
      .query("uploads")
      .withIndex("by_anonId", (q) => q.eq("anonId", anonId))
      .collect();
    for (const row of uploads) {
      if (!row.userId) await ctx.db.patch(row._id, { userId: clerkUserId });
    }

    const resumes = await ctx.db
      .query("parsedResumes")
      .withIndex("by_anonId", (q) => q.eq("anonId", anonId))
      .collect();
    for (const row of resumes) {
      if (!row.userId) await ctx.db.patch(row._id, { userId: clerkUserId });
    }

    const analyses = await ctx.db
      .query("analyses")
      .withIndex("by_anonId", (q) => q.eq("anonId", anonId))
      .collect();
    for (const row of analyses) {
      if (!row.userId) await ctx.db.patch(row._id, { userId: clerkUserId });
    }

    await ctx.db.patch(user._id, {
      mergedAnonIds: [...user.mergedAnonIds, anonId],
    });

    return { merged: true, counts: { uploads: uploads.length, resumes: resumes.length, analyses: analyses.length } };
  },
});
