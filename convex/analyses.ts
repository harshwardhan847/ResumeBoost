import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";

const scoresValidator = v.object({
  interview: v.number(),
  ats: v.number(),
  keywordMatch: v.number(),
  formatting: v.number(),
  grammar: v.number(),
  readability: v.number(),
});

const suggestionValidator = v.object({
  id: v.string(),
  category: v.string(),
  severity: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
  message: v.string(),
  relatedSection: v.optional(v.string()),
});

export const createPendingAnalysis = mutation({
  args: {
    parsedResumeId: v.id("parsedResumes"),
    anonId: v.optional(v.string()),
    userId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.anonId && !args.userId) {
      throw new Error("createPendingAnalysis requires an anonId or userId");
    }
    return await ctx.db.insert("analyses", {
      parsedResumeId: args.parsedResumeId,
      anonId: args.anonId,
      userId: args.userId,
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

export const getAnalysis = query({
  args: { id: v.id("analyses") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

export const listAnalysesForOwner = query({
  args: { anonId: v.optional(v.string()), userId: v.optional(v.string()) },
  handler: async (ctx, { anonId, userId }) => {
    if (userId) {
      return await ctx.db
        .query("analyses")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .order("desc")
        .collect();
    }
    if (anonId) {
      return await ctx.db
        .query("analyses")
        .withIndex("by_anonId", (q) => q.eq("anonId", anonId))
        .order("desc")
        .collect();
    }
    return [];
  },
});

/** Auth-scoped analyses for the signed-in user's dashboard. */
export const listMyAnalyses = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db
      .query("analyses")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .order("desc")
      .collect();
  },
});

// Called from the analyzeResumeAction Convex action (Phase 3) once the AI
// provider returns a validated result — not exposed to the client directly.
export const completeAnalysis = internalMutation({
  args: {
    id: v.id("analyses"),
    scores: scoresValidator,
    sectionBreakdown: v.any(),
    suggestions: v.array(suggestionValidator),
    aiProviderMeta: v.object({
      provider: v.string(),
      model: v.string(),
      promptVersion: v.string(),
    }),
  },
  handler: async (ctx, { id, ...result }) => {
    await ctx.db.patch(id, { ...result, status: "complete" });
  },
});

export const failAnalysis = internalMutation({
  args: { id: v.id("analyses"), error: v.string() },
  handler: async (ctx, { id, error }) => {
    await ctx.db.patch(id, { status: "error", error });
  },
});
