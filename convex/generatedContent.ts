import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Read + write helpers for everything the optimize pipeline produces:
 * optimized resumes, cover letters, LinkedIn content, and rendered file
 * assets. Writes are internal (only the pipeline calls them); reads are
 * owner-scoped through the parent order.
 */

async function assertOwnsOrder(
  ctx: { auth: { getUserIdentity: () => Promise<{ subject: string } | null> }; db: { get: (id: import("./_generated/dataModel").Id<"orders">) => Promise<{ userId: string } | null> } },
  orderId: import("./_generated/dataModel").Id<"orders">
) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return false;
  const order = await ctx.db.get(orderId);
  return !!order && order.userId === identity.subject;
}

const scoresValidator = v.object({
  interview: v.number(),
  ats: v.number(),
  keywordMatch: v.number(),
  formatting: v.number(),
  grammar: v.number(),
  readability: v.number(),
});

export const saveOptimizedResume = internalMutation({
  args: {
    orderId: v.id("orders"),
    parsedResumeId: v.id("parsedResumes"),
    resumeJson: v.any(),
    guardrail: v.object({ flagged: v.boolean(), issues: v.array(v.string()) }),
    afterScores: v.optional(scoresValidator),
    aiProviderMeta: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("optimizedResumes", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

export const saveCoverLetter = internalMutation({
  args: {
    orderId: v.id("orders"),
    jobRole: v.string(),
    jobDescription: v.optional(v.string()),
    content: v.string(),
    aiProviderMeta: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("coverLetters", { ...args, createdAt: Date.now() });
  },
});

export const saveLinkedinContent = internalMutation({
  args: {
    orderId: v.id("orders"),
    headline: v.string(),
    about: v.string(),
    skills: v.array(v.string()),
    summary: v.string(),
    aiProviderMeta: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("linkedinContent", { ...args, createdAt: Date.now() });
  },
});

export const saveGeneratedAsset = internalMutation({
  args: {
    orderId: v.id("orders"),
    kind: v.union(
      v.literal("resume_pdf"),
      v.literal("resume_docx"),
      v.literal("cover_letter_pdf"),
      v.literal("cover_letter_docx")
    ),
    storageId: v.id("_storage"),
    pageCount: v.optional(v.number()),
    fitReport: v.optional(
      v.object({
        appliedLevel: v.number(),
        trimmedItemIds: v.array(v.string()),
        warning: v.optional(v.string()),
      })
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("generatedAssets", { ...args, createdAt: Date.now() });
  },
});

/** Owner-scoped bundle of everything produced for an order, with signed
 * download URLs for each rendered asset. Drives the checkout-success and
 * dashboard download views (reactively — no polling). */
export const getOrderDeliverables = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    if (!(await assertOwnsOrder(ctx, orderId))) return null;

    // The "before" score comes from the analysis this order was placed against.
    const order = await ctx.db.get(orderId);
    let beforeScore: number | undefined;
    if (order?.analysisId) {
      const analysis = await ctx.db.get(order.analysisId);
      beforeScore = analysis?.scores?.interview;
    }

    const [optimizedResume, coverLetter, linkedin, assets] = await Promise.all([
      ctx.db
        .query("optimizedResumes")
        .withIndex("by_orderId", (q) => q.eq("orderId", orderId))
        .unique(),
      ctx.db
        .query("coverLetters")
        .withIndex("by_orderId", (q) => q.eq("orderId", orderId))
        .unique(),
      ctx.db
        .query("linkedinContent")
        .withIndex("by_orderId", (q) => q.eq("orderId", orderId))
        .unique(),
      ctx.db
        .query("generatedAssets")
        .withIndex("by_orderId", (q) => q.eq("orderId", orderId))
        .collect(),
    ]);

    const assetsWithUrls = await Promise.all(
      assets.map(async (a) => ({
        ...a,
        url: await ctx.storage.getUrl(a.storageId),
      }))
    );

    // "Ready" means every deliverable the tier promises exists — not just the
    // resume PDF/DOCX. Otherwise a career_pack would flash "ready" before its
    // cover letter / LinkedIn content finishes generating.
    const tier = order?.tier;
    const wantsCover = tier === "resume_cover" || tier === "career_pack";
    const wantsLinkedin = tier === "career_pack";
    const filesReady =
      assets.length > 0 &&
      (!wantsCover || coverLetter !== null) &&
      (!wantsLinkedin || linkedin !== null);

    return {
      optimizedResume,
      coverLetter,
      linkedin,
      assets: assetsWithUrls,
      beforeScore,
      afterScore: optimizedResume?.afterScores?.interview,
      tier,
      filesReady,
    };
  },
});
