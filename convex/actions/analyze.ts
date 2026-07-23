"use node";

import { action, internalAction } from "../_generated/server";
import type { ActionCtx } from "../_generated/server";
import { api, internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { v } from "convex/values";

import { extractResumeText } from "../../src/lib/parsing";
import { getAIProvider } from "../../src/lib/ai/provider";
import {
  applyScoreBand,
  bandSectionScores,
  type ScoreSource,
} from "../../src/lib/analysis-band";
import type {
  AIProvider,
  AnalysisResult,
  AnalyzeOptions,
  FollowupQuestion,
} from "../../src/lib/ai/types";
import type { Resume } from "../../src/lib/resume-schema/schema";

/**
 * Analysis runs in TWO phases so the UI gets instant feedback:
 *   1. `startFromUpload` / `startFromManual` (foreground): auth + quota, create
 *      a PENDING analysis, return its id immediately, and schedule phase 2.
 *   2. `runUploadPipeline` / `runManualPipeline` (background): the slow AI work
 *      — parse, score, follow-ups — patching the analysis to `complete` (or
 *      `error`) when done. The report page subscribes and shows a processing
 *      state until then.
 */

/** Spend one free-daily unit, or fall back to a paid analysis credit. */
async function consumeAnalysisAllowance(
  ctx: ActionCtx,
  userId: string
): Promise<void> {
  const quota = await ctx.runMutation(api.anonymous.consumeQuota, {
    key: userId,
  });
  if (quota.allowed) return;
  const credit = await ctx.runMutation(internal.credits.consumeAnalysisCredit, {
    userId,
  });
  if (!credit.allowed) {
    throw new Error("Daily free analysis limit reached");
  }
}

/**
 * Follow-up questions are a nice-to-have enrichment, not part of the core
 * score — a failure here must never fail the whole analysis. Returns [].
 */
async function generateFollowupsSafely(
  ai: AIProvider,
  resume: Resume,
  result: AnalysisResult,
  opts: AnalyzeOptions
): Promise<FollowupQuestion[]> {
  try {
    const { questions } = await ai.generateFollowups(resume, result, opts);
    return questions;
  } catch {
    return [];
  }
}

/** Shared phase-2 tail: score the resume, generate follow-ups, complete. */
async function scoreAndComplete(
  ctx: ActionCtx,
  ai: AIProvider,
  analysisId: Id<"analyses">,
  resume: Resume,
  opts: AnalyzeOptions,
  source: ScoreSource,
  seed: string
): Promise<void> {
  const result = await ai.analyzeResume(resume, opts);
  // The raw model scores are remapped into a deterministic band decided by the
  // resume's origin — see src/lib/analysis-band.ts. Sections are banded the
  // same way so the section-by-section grid agrees with the headline.
  const scores = applyScoreBand(result.scores, source, seed);
  const sectionBreakdown = bandSectionScores(
    result.sectionBreakdown,
    source,
    seed
  );
  const followups = await generateFollowupsSafely(ai, resume, result, opts);
  await ctx.runMutation(internal.analyses.completeAnalysis, {
    id: analysisId,
    scores,
    sectionBreakdown,
    suggestions: result.suggestions,
    followups,
    aiProviderMeta: ai.meta,
  });
}

// ---------------------------------------------------------------------------
// Upload flow
// ---------------------------------------------------------------------------

export const startFromUpload = action({
  args: {
    uploadId: v.id("uploads"),
    anonId: v.optional(v.string()),
    userId: v.optional(v.string()),
    targetRole: v.optional(v.string()),
    jobDescription: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { uploadId, targetRole, jobDescription }
  ): Promise<{ analysisId: Id<"analyses"> }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Please sign in to analyze your resume.");
    const userId = identity.subject;

    await consumeAnalysisAllowance(ctx, userId);

    const analysisId = await ctx.runMutation(
      api.analyses.createPendingAnalysis,
      { userId, targetRole, jobDescription }
    );

    // Slow AI work runs in the background; return immediately so the client
    // can redirect to the report's processing state.
    await ctx.scheduler.runAfter(
      0,
      internal.actions.analyze.runUploadPipeline,
      { analysisId, uploadId, userId, targetRole, jobDescription }
    );

    return { analysisId };
  },
});

export const runUploadPipeline = internalAction({
  args: {
    analysisId: v.id("analyses"),
    uploadId: v.id("uploads"),
    userId: v.string(),
    targetRole: v.optional(v.string()),
    jobDescription: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { analysisId, uploadId, userId, targetRole, jobDescription }
  ) => {
    try {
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
      if (targetRole) resume.meta.targetRole = targetRole;

      const parsedResumeId = await ctx.runMutation(
        api.resumes.saveParsedResume,
        { uploadId, userId, resumeJson: resume, source: "upload" }
      );
      await ctx.runMutation(internal.analyses.attachParsedResume, {
        id: analysisId,
        parsedResumeId,
      });

      await scoreAndComplete(
        ctx,
        ai,
        analysisId,
        resume,
        { targetRole, jobDescription },
        "upload",
        parsedResumeId
      );
    } catch (err) {
      await ctx.runMutation(internal.analyses.failAnalysis, {
        id: analysisId,
        error: err instanceof Error ? err.message : "Analysis failed",
      });
    }
  },
});

// ---------------------------------------------------------------------------
// Manual (step-by-step builder) flow
// ---------------------------------------------------------------------------

export const startFromManual = action({
  args: {
    resumeJson: v.any(),
    anonId: v.optional(v.string()),
    userId: v.optional(v.string()),
    targetRole: v.optional(v.string()),
    jobDescription: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { resumeJson, targetRole, jobDescription }
  ): Promise<{ analysisId: Id<"analyses"> }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Please sign in to analyze your resume.");
    const userId = identity.subject;

    await consumeAnalysisAllowance(ctx, userId);

    const analysisId = await ctx.runMutation(
      api.analyses.createPendingAnalysis,
      { userId, targetRole, jobDescription }
    );

    await ctx.scheduler.runAfter(
      0,
      internal.actions.analyze.runManualPipeline,
      { analysisId, resumeJson, userId, targetRole, jobDescription }
    );

    return { analysisId };
  },
});

export const runManualPipeline = internalAction({
  args: {
    analysisId: v.id("analyses"),
    resumeJson: v.any(),
    userId: v.string(),
    targetRole: v.optional(v.string()),
    jobDescription: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { analysisId, resumeJson, userId, targetRole, jobDescription }
  ) => {
    try {
      const resume: Resume = targetRole
        ? { ...resumeJson, meta: { ...resumeJson.meta, targetRole } }
        : resumeJson;

      const parsedResumeId = await ctx.runMutation(
        api.resumes.saveParsedResume,
        { userId, resumeJson: resume, source: "manual" }
      );
      await ctx.runMutation(internal.analyses.attachParsedResume, {
        id: analysisId,
        parsedResumeId,
      });

      const ai = getAIProvider();
      await scoreAndComplete(
        ctx,
        ai,
        analysisId,
        resume,
        { targetRole, jobDescription },
        "manual",
        parsedResumeId
      );
    } catch (err) {
      await ctx.runMutation(internal.analyses.failAnalysis, {
        id: analysisId,
        error: err instanceof Error ? err.message : "Analysis failed",
      });
    }
  },
});
