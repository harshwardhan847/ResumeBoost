import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { v } from "convex/values";

const followupValidator = v.object({
  id: v.string(),
  question: v.string(),
  section: v.string(),
  experienceId: v.optional(v.string()),
});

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
    userId: v.string(),
    targetRole: v.optional(v.string()),
    jobDescription: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // The parsed resume is attached later, once background parsing completes.
    return await ctx.db.insert("analyses", {
      userId: args.userId,
      targetRole: args.targetRole,
      jobDescription: args.jobDescription,
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

/** Attaches the parsed resume to a pending analysis after parsing finishes. */
export const attachParsedResume = internalMutation({
  args: {
    id: v.id("analyses"),
    parsedResumeId: v.id("parsedResumes"),
  },
  handler: async (ctx, { id, parsedResumeId }) => {
    await ctx.db.patch(id, { parsedResumeId });
  },
});

export const getAnalysis = query({
  args: { id: v.id("analyses") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

/** Unscoped analysis read for the optimize pipeline (runs as the system). */
export const getAnalysisInternal = internalQuery({
  args: { id: v.id("analyses") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

/**
 * Saves the user's answers to the AI follow-up questions. Open by analysis id
 * (matching getAnalysis) so the anonymous free-analysis flow can use it; the
 * answers only ever enrich that one resume's paid generation.
 */
export const saveFollowupAnswers = mutation({
  args: {
    id: v.id("analyses"),
    answers: v.array(v.object({ id: v.string(), answer: v.string() })),
  },
  handler: async (ctx, { id, answers }) => {
    const analysis = await ctx.db.get(id);
    if (!analysis) throw new Error("Analysis not found");
    // Keep only non-empty answers, trimmed.
    const cleaned = answers
      .map((a) => ({ id: a.id, answer: a.answer.trim() }))
      .filter((a) => a.answer.length > 0);
    await ctx.db.patch(id, { followupAnswers: cleaned });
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
    followups: v.optional(v.array(followupValidator)),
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
