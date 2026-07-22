import { internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";

import { ResumeSchema } from "../src/lib/resume-schema/schema";

export const saveParsedResume = mutation({
  args: {
    uploadId: v.optional(v.id("uploads")),
    anonId: v.optional(v.string()),
    userId: v.optional(v.string()),
    resumeJson: v.any(),
    source: v.union(
      v.literal("upload"),
      v.literal("manual"),
      v.literal("ai_optimized")
    ),
  },
  handler: async (ctx, args) => {
    if (!args.anonId && !args.userId) {
      throw new Error("saveParsedResume requires an anonId or userId");
    }
    // Validated here (not just typed as v.any() in the schema) so a
    // malformed resume can never reach the renderers or the AI pipeline.
    const resume = ResumeSchema.parse(args.resumeJson);
    const now = Date.now();
    return await ctx.db.insert("parsedResumes", {
      uploadId: args.uploadId,
      anonId: args.anonId,
      userId: args.userId,
      resumeJson: resume,
      source: args.source,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const getParsedResume = query({
  args: { id: v.id("parsedResumes") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

/** Unscoped read for the optimize pipeline (runs as the system). */
export const getParsedResumeInternal = internalQuery({
  args: { id: v.id("parsedResumes") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

export const updateParsedResume = mutation({
  args: { id: v.id("parsedResumes"), resumeJson: v.any() },
  handler: async (ctx, { id, resumeJson }) => {
    const resume = ResumeSchema.parse(resumeJson);
    await ctx.db.patch(id, { resumeJson: resume, updatedAt: Date.now() });
  },
});
