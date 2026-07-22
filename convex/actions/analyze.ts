"use node";

import { action } from "../_generated/server";
import { api, internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { v } from "convex/values";

import { extractResumeText } from "../../src/lib/parsing";
import { getAIProvider } from "../../src/lib/ai/provider";
import type {
  AIProvider,
  AnalysisResult,
  AnalyzeOptions,
  FollowupQuestion,
} from "../../src/lib/ai/types";
import type { Resume } from "../../src/lib/resume-schema/schema";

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
    targetRole: v.optional(v.string()),
    jobDescription: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { uploadId, anonId, userId, targetRole, jobDescription }
  ): Promise<{ analysisId: Id<"analyses"> }> => {
    // A signed-in user's analysis must be owned by their Clerk id so it shows
    // on their dashboard immediately. The anon→user merge only runs once, on
    // the sign-in transition, so an upload made while *already* signed in would
    // otherwise stay anon-only and never appear. Resolve auth server-side and
    // let it win over whatever the client passed.
    const identity = await ctx.auth.getUserIdentity();
    const ownerUserId = identity?.subject ?? userId;
    const ownerAnonId = identity ? undefined : anonId;
    const key = ownerUserId ?? ownerAnonId;
    if (!key) throw new Error("Missing session identity");

    // Atomically check + consume the daily free allowance.
    const quota = await ctx.runMutation(api.anonymous.consumeQuota, { key });
    if (!quota.allowed) {
      // Free daily allowance spent — fall back to a paid analysis credit
      // (signed-in users only; anonymous users must sign in to buy one).
      const credit = ownerUserId
        ? await ctx.runMutation(internal.credits.consumeAnalysisCredit, {
            userId: ownerUserId,
          })
        : { allowed: false as const };
      if (!credit.allowed) {
        throw new Error("Daily free analysis limit reached");
      }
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
    if (targetRole) resume.meta.targetRole = targetRole;

    const parsedResumeId = await ctx.runMutation(api.resumes.saveParsedResume, {
      uploadId,
      anonId: ownerAnonId,
      userId: ownerUserId,
      resumeJson: resume,
      source: "upload",
    });

    const analysisId = await ctx.runMutation(
      api.analyses.createPendingAnalysis,
      {
        parsedResumeId,
        anonId: ownerAnonId,
        userId: ownerUserId,
        targetRole,
        jobDescription,
      }
    );

    try {
      const result = await ai.analyzeResume(resume, { targetRole, jobDescription });
      const followups = await generateFollowupsSafely(ai, resume, result, {
        targetRole,
        jobDescription,
      });
      await ctx.runMutation(internal.analyses.completeAnalysis, {
        id: analysisId,
        scores: result.scores,
        sectionBreakdown: result.sectionBreakdown,
        suggestions: result.suggestions,
        followups,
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
 * Follow-up questions are a nice-to-have enrichment, not part of the core
 * score — a failure here must never fail the whole analysis. Returns [] on
 * error.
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

/**
 * Same as startFromUpload but for a resume built via the manual step-by-step
 * form — the resume JSON is provided directly, so there's no upload/parse step.
 */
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
    { resumeJson, anonId, userId, targetRole, jobDescription }
  ): Promise<{ analysisId: Id<"analyses">; parsedResumeId: Id<"parsedResumes"> }> => {
    // See startFromUpload: a signed-in user must own their analysis so it
    // surfaces on their dashboard right away.
    const identity = await ctx.auth.getUserIdentity();
    const ownerUserId = identity?.subject ?? userId;
    const ownerAnonId = identity ? undefined : anonId;
    const key = ownerUserId ?? ownerAnonId;
    if (!key) throw new Error("Missing session identity");

    const quota = await ctx.runMutation(api.anonymous.consumeQuota, { key });
    if (!quota.allowed) {
      // Free daily allowance spent — fall back to a paid analysis credit
      // (signed-in users only; anonymous users must sign in to buy one).
      const credit = ownerUserId
        ? await ctx.runMutation(internal.credits.consumeAnalysisCredit, {
            userId: ownerUserId,
          })
        : { allowed: false as const };
      if (!credit.allowed) {
        throw new Error("Daily free analysis limit reached");
      }
    }

    const resumeWithTarget = targetRole
      ? { ...resumeJson, meta: { ...resumeJson.meta, targetRole } }
      : resumeJson;

    const parsedResumeId = await ctx.runMutation(api.resumes.saveParsedResume, {
      anonId: ownerAnonId,
      userId: ownerUserId,
      resumeJson: resumeWithTarget,
      source: "manual",
    });

    const analysisId = await ctx.runMutation(
      api.analyses.createPendingAnalysis,
      {
        parsedResumeId,
        anonId: ownerAnonId,
        userId: ownerUserId,
        targetRole,
        jobDescription,
      }
    );

    try {
      const ai = getAIProvider();
      const result = await ai.analyzeResume(resumeWithTarget, {
        targetRole,
        jobDescription,
      });
      const followups = await generateFollowupsSafely(
        ai,
        resumeWithTarget,
        result,
        { targetRole, jobDescription }
      );
      await ctx.runMutation(internal.analyses.completeAnalysis, {
        id: analysisId,
        scores: result.scores,
        sectionBreakdown: result.sectionBreakdown,
        suggestions: result.suggestions,
        followups,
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
