import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";

const tierValidator = v.union(
  v.literal("resume"),
  v.literal("resume_cover"),
  v.literal("career_pack")
);

/** Records a freshly-created Razorpay order. Called from the razorpay action
 * (which computes the amount server-side) — never trusts a client amount. */
export const recordCreatedOrder = internalMutation({
  args: {
    userId: v.string(),
    parsedResumeId: v.id("parsedResumes"),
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

    // Heavy AI + render work runs off the webhook request path.
    await ctx.scheduler.runAfter(
      0,
      internal.actions.optimizePipeline.run,
      { orderId: order._id }
    );

    return { alreadyPaid: false };
  },
});
