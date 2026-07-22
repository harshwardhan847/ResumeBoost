"use node";

import { action } from "../_generated/server";
import { api, internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { v } from "convex/values";

import { extractResumeText } from "../../src/lib/parsing";
import { getAIProvider } from "../../src/lib/ai/provider";

/**
 * The free-tier pipeline: consume one quota unit, pull the uploaded file,
 * deterministically extract its text, parse it into structured JSON (AI),
 * score it (AI), and store the report. Text extraction is non-AI; the model
 * only ever turns text→JSON or scores — it never invents content.
 */
export const startFromUpload = action({
  args: {
    uploadId: v.id("uploads"),
    anonId: v.optional(v.string()),
    userId: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { uploadId, anonId, userId }
  ): Promise<{ analysisId: Id<"analyses"> }> => {
    const key = userId ?? anonId;
    if (!key) throw new Error("Missing session identity");

    // Atomically check + consume the daily free allowance.
    const quota = await ctx.runMutation(api.anonymous.consumeQuota, { key });
    if (!quota.allowed) {
      throw new Error("Daily free analysis limit reached");
    }

    const upload = await ctx.runQuery(api.uploads.getUpload, { uploadId });
    if (!upload) throw new Error("Upload not found");

    const blob = await ctx.storage.get(upload.storageId);
    if (!blob) throw new Error("Uploaded file missing from storage");
    const buffer = Buffer.from(await blob.arrayBuffer());

    const text = await extractResumeText(buffer, upload.fileType);
    if (!text.trim()) {
      throw new Error("Could not read any text from this file");
    }

    const ai = getAIProvider();
    const resume = await ai.parseResume(text);

    const parsedResumeId = await ctx.runMutation(api.resumes.saveParsedResume, {
      uploadId,
      anonId,
      userId,
      resumeJson: resume,
      source: "upload",
    });

    const analysisId = await ctx.runMutation(
      api.analyses.createPendingAnalysis,
      { parsedResumeId, anonId, userId }
    );

    try {
      const result = await ai.analyzeResume(resume);
      await ctx.runMutation(internal.analyses.completeAnalysis, {
        id: analysisId,
        scores: result.scores,
        sectionBreakdown: result.sectionBreakdown,
        suggestions: result.suggestions,
        aiProviderMeta: ai.meta,
      });
    } catch (err) {
      await ctx.runMutation(internal.analyses.failAnalysis, {
        id: analysisId,
        error: err instanceof Error ? err.message : "Analysis failed",
      });
    }

    return { analysisId };
  },
});

/**
 * Same as startFromUpload but for a resume built via the manual step-by-step
 * form — the resume JSON is provided directly, so there's no upload/parse step.
 */
export const startFromManual = action({
  args: {
    resumeJson: v.any(),
    anonId: v.optional(v.string()),
    userId: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { resumeJson, anonId, userId }
  ): Promise<{ analysisId: Id<"analyses">; parsedResumeId: Id<"parsedResumes"> }> => {
    const key = userId ?? anonId;
    if (!key) throw new Error("Missing session identity");

    const quota = await ctx.runMutation(api.anonymous.consumeQuota, { key });
    if (!quota.allowed) {
      throw new Error("Daily free analysis limit reached");
    }

    const parsedResumeId = await ctx.runMutation(api.resumes.saveParsedResume, {
      anonId,
      userId,
      resumeJson,
      source: "manual",
    });

    const analysisId = await ctx.runMutation(
      api.analyses.createPendingAnalysis,
      { parsedResumeId, anonId, userId }
    );

    try {
      const ai = getAIProvider();
      const result = await ai.analyzeResume(resumeJson);
      await ctx.runMutation(internal.analyses.completeAnalysis, {
        id: analysisId,
        scores: result.scores,
        sectionBreakdown: result.sectionBreakdown,
        suggestions: result.suggestions,
        aiProviderMeta: ai.meta,
      });
    } catch (err) {
      await ctx.runMutation(internal.analyses.failAnalysis, {
        id: analysisId,
        error: err instanceof Error ? err.message : "Analysis failed",
      });
    }

    return { analysisId, parsedResumeId };
  },
});
