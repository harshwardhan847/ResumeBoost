import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";

const tierValidator = v.union(
  v.literal("intro"),
  v.literal("resume"),
  v.literal("resume_cover"),
  v.literal("career_pack"),
  v.literal("extra_analysis")
);

/** Records a freshly-created Razorpay order. Called from the razorpay action
 * (which computes the amount server-side) — never trusts a client amount. */
export const recordCreatedOrder = internalMutation({
  args: {
    userId: v.string(),
    parsedResumeId: v.optional(v.id("parsedResumes")),
    analysisId: v.optional(v.id("analyses")),
    tier: tierValidator,
    amount: v.number(),
    razorpayOrderId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("orders", {
      ...args,
      status: "created",
      createdAt: Date.now(),
    });
  },
});

export const getOrder = query({
  args: { id: v.id("orders") },
  handler: async (ctx, { id }) => {
    const order = await ctx.db.get(id);
    if (!order) return null;
    const identity = await ctx.auth.getUserIdentity();
    // Only the owner may read their order.
    if (!identity || identity.subject !== order.userId) return null;
    return order;
  },
});

/**
 * Whether a user has ever completed a purchase. Used to gate the first-time
 * `intro` offer server-side so it can't be redeemed twice (see
 * actions/razorpay.createOrder).
 */
export const userHasPaidOrder = internalQuery({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const paid = await ctx.db
      .query("orders")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "paid"))
      .first();
    return paid !== null;
  },
});

/** Unscoped order read for the optimize pipeline (runs as the system). */
export const getOrderInternal = internalQuery({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    return await ctx.db.get(orderId);
  },
});

export const getOrderByRazorpayId = internalMutation({
  args: { razorpayOrderId: v.string() },
  handler: async (ctx, { razorpayOrderId }) => {
    return await ctx.db
      .query("orders")
      .withIndex("by_razorpayOrderId", (q) =>
        q.eq("razorpayOrderId", razorpayOrderId)
      )
      .unique();
  },
});

export const listOrdersForUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db
      .query("orders")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .order("desc")
      .collect();
  },
});

/**
 * Marks an order paid and kicks off the optimization pipeline. Idempotent —
 * duplicate webhook deliveries for an already-paid order are a no-op. The
 * webhook (convex/http.ts) is the sole source of truth for unlocking downloads.
 */
export const markPaid = internalMutation({
  args: {
    razorpayOrderId: v.string(),
    razorpayPaymentId: v.string(),
    razorpaySignature: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const order = await ctx.db
      .query("orders")
      .withIndex("by_razorpayOrderId", (q) =>
        q.eq("razorpayOrderId", args.razorpayOrderId)
      )
      .unique();
    if (!order) throw new Error("Order not found for webhook");
    if (order.status === "paid") return { alreadyPaid: true };

    await ctx.db.patch(order._id, {
      status: "paid",
      paidAt: Date.now(),
      razorpayPaymentId: args.razorpayPaymentId,
      razorpaySignature: args.razorpaySignature,
    });

    // An extra-analysis purchase just tops up the user's analysis credits —
    // there's nothing to generate.
    if (order.tier === "extra_analysis") {
      const existing = await ctx.db
        .query("analysisCredits")
        .withIndex("by_userId", (q) => q.eq("userId", order.userId))
        .unique();
      if (existing) {
        await ctx.db.patch(existing._id, {
          remaining: existing.remaining + 1,
          updatedAt: Date.now(),
        });
      } else {
        await ctx.db.insert("analysisCredits", {
          userId: order.userId,
          remaining: 1,
          updatedAt: Date.now(),
        });
      }
      return { alreadyPaid: false };
    }

    // NOTE: for optimization orders, generation is NOT started here. Right
    // after paying, the user answers the AI follow-up questions on the success
    // page, then triggers a single generation via `startGeneration` (so their
    // answers are folded into the final resume). See actions/optimizePipeline.
    return { alreadyPaid: false };
  },
});

/**
 * Kicks off the post-payment optimize pipeline for an order the caller owns.
 * Called from the checkout-success / dashboard flow once the user has
 * answered (or skipped) the AI follow-up questions. Idempotent via
 * `generationStartedAt`, so a double-click or a re-visit can't double-run it.
 */
export const startGeneration = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const order = await ctx.db.get(orderId);
    if (!order || order.userId !== identity.subject) {
      throw new Error("Order not found");
    }
    if (order.status !== "paid") throw new Error("Order is not paid yet");
    if (order.generationStartedAt) return { started: false as const };

    await ctx.db.patch(orderId, { generationStartedAt: Date.now() });
    await ctx.scheduler.runAfter(0, internal.actions.optimizePipeline.run, {
      orderId,
    });
    return { started: true as const };
  },
});
