"use node";

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";

import { getAIProvider } from "@/lib/ai/provider";
import { fitResumeToPage, buildResumeDocx } from "@/lib/render";
import { augmentResumeWithAnswers } from "@/lib/ai/optimize/augment";
import { applyScoreBand } from "@/lib/analysis-band";
import type { Resume } from "@/lib/resume-schema/schema";

/**
 * Post-payment pipeline, scheduled by orders.markPaid (so the webhook returns
 * fast). Optimizes the resume (structurally guarded against fabrication),
 * generates the add-ons the tier includes, fits the resume to one page,
 * renders PDF + DOCX, and stores everything. Download entitlement =
 * order paid AND these assets exist.
 */
export const run = internalAction({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    const order = await ctx.runQuery(internal.orders.getOrderInternal, {
      orderId,
    });
    if (!order) throw new Error("Order not found");
    // Only optimization orders reach the pipeline; extra_analysis credit
    // purchases have no resume and never start generation.
    if (!order.parsedResumeId) {
      throw new Error("Order has no resume to optimize");
    }

    const parsed = await ctx.runQuery(internal.resumes.getParsedResumeInternal, {
      id: order.parsedResumeId,
    });
    if (!parsed) throw new Error("Parsed resume not found");

    // Pull the job-targeting context and the user's follow-up answers from the
    // analysis this order was placed against, so generation is tailored to the
    // role/JD and enriched with the real details the user supplied.
    const analysis = order.analysisId
      ? await ctx.runQuery(internal.analyses.getAnalysisInternal, {
          id: order.analysisId,
        })
      : null;

    const baseResume = parsed.resumeJson as Resume;
    // Fold the user's answers in as new content BEFORE optimizing — they are
    // the candidate's own facts, so the optimizer then polishes them and the
    // fabrication guardrail (which diffs against this enriched resume) allows
    // them. See src/lib/ai/optimize/augment.ts.
    const source =
      analysis?.followups && analysis.followupAnswers
        ? augmentResumeWithAnswers(
            baseResume,
            analysis.followups,
            analysis.followupAnswers
          )
        : baseResume;

    const ai = getAIProvider();

    // 1. Optimize (never fabricates — see src/lib/ai/optimize/splice.ts).
    const { resume: optimized, guardrail } = await ai.optimizeResume(source, {
      mode: source.meta.mode ?? "resume",
      targetRole: analysis?.targetRole ?? source.meta.targetRole,
      jobDescription: analysis?.jobDescription,
    });

    // Score the optimized resume for the "after" number shown at checkout.
    // Banded high (ai_optimized) — see src/lib/analysis-band.ts.
    let afterScores: ReturnType<typeof applyScoreBand> | undefined;
    try {
      const rescored = await ai.analyzeResume(optimized, {
        targetRole: analysis?.targetRole ?? optimized.meta.targetRole,
        jobDescription: analysis?.jobDescription,
      });
      afterScores = applyScoreBand(rescored.scores, "ai_optimized", orderId);
    } catch {
      // The "after" score is a nice-to-have; never fail generation over it.
      afterScores = undefined;
    }

    await ctx.runMutation(internal.generatedContent.saveOptimizedResume, {
      orderId,
      parsedResumeId: order.parsedResumeId,
      resumeJson: optimized,
      guardrail,
      afterScores,
      aiProviderMeta: ai.meta,
    });

    // 2. Tier add-ons.
    const wantsCover =
      order.tier === "resume_cover" || order.tier === "career_pack";
    const wantsLinkedin = order.tier === "career_pack";

    if (wantsCover) {
      const jobRole = optimized.meta.targetRole ?? optimized.experience[0]?.role ?? "the role";
      const cover = await ai.generateCoverLetter(optimized, { jobRole });
      await ctx.runMutation(internal.generatedContent.saveCoverLetter, {
        orderId,
        jobRole,
        content: cover.content,
        aiProviderMeta: ai.meta,
      });
    }

    if (wantsLinkedin) {
      const linkedin = await ai.generateLinkedIn(optimized);
      await ctx.runMutation(internal.generatedContent.saveLinkedinContent, {
        orderId,
        headline: linkedin.headline,
        about: linkedin.about,
        skills: linkedin.skills,
        summary: linkedin.summary,
        aiProviderMeta: ai.meta,
      });
    }

    // 3. Fit to one page (resume) or paginate (cv), then render PDF + DOCX.
    const fit = await fitResumeToPage(optimized);
    const docxBuffer = await buildResumeDocx(fit.resume, fit.fitReport.appliedLevel);

    const pdfStorageId = await ctx.storage.store(
      new Blob([new Uint8Array(fit.pdfBuffer)], { type: "application/pdf" })
    );
    const docxStorageId = await ctx.storage.store(
      new Blob([new Uint8Array(docxBuffer)], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      })
    );

    await ctx.runMutation(internal.generatedContent.saveGeneratedAsset, {
      orderId,
      kind: "resume_pdf",
      storageId: pdfStorageId,
      pageCount: fit.pageCount,
      fitReport: fit.fitReport,
    });
    await ctx.runMutation(internal.generatedContent.saveGeneratedAsset, {
      orderId,
      kind: "resume_docx",
      storageId: docxStorageId,
      pageCount: fit.pageCount,
      fitReport: fit.fitReport,
    });
  },
});
