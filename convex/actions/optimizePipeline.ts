"use node";

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";

import { getAIProvider } from "@/lib/ai/provider";
import { fitResumeToPage, buildResumeDocx } from "@/lib/render";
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

    const parsed = await ctx.runQuery(internal.resumes.getParsedResumeInternal, {
      id: order.parsedResumeId,
    });
    if (!parsed) throw new Error("Parsed resume not found");

    const source = parsed.resumeJson as Resume;
    const ai = getAIProvider();

    // 1. Optimize (never fabricates — see src/lib/ai/optimize/splice.ts).
    const { resume: optimized, guardrail } = await ai.optimizeResume(source, {
      mode: source.meta.mode ?? "resume",
      targetRole: source.meta.targetRole,
    });

    await ctx.runMutation(internal.generatedContent.saveOptimizedResume, {
      orderId,
      parsedResumeId: order.parsedResumeId,
      resumeJson: optimized,
      guardrail,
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
