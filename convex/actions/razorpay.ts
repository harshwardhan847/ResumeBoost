"use node";

import { action } from "../_generated/server";
import { internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { v } from "convex/values";

import { createRazorpayOrder } from "../../src/lib/razorpay/client";
import { isTier, getAmountPaise } from "../../src/lib/razorpay/pricing";

/**
 * Creates a Razorpay order for a tier and records it. Auth-gated — checkout
 * requires a signed-in Clerk user. The amount is computed server-side from
 * the tier (src/lib/razorpay/pricing) and never taken from the client.
 */
export const createOrder = action({
  args: {
    tier: v.string(),
    parsedResumeId: v.id("parsedResumes"),
    analysisId: v.optional(v.id("analyses")),
  },
  handler: async (
    ctx,
    { tier, parsedResumeId, analysisId }
  ): Promise<{
    orderId: Id<"orders">;
    razorpayOrderId: string;
    amount: number;
    keyId: string;
    currency: "INR";
  }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("You must be signed in to purchase.");
    if (!isTier(tier)) throw new Error(`Unknown tier: ${tier}`);

    const receipt = `rb_${Date.now()}_${identity.subject.slice(-8)}`;
    const { razorpayOrderId, amount, keyId } = await createRazorpayOrder({
      tier,
      receipt,
      notes: { clerkUserId: identity.subject, tier },
    });

    const orderId = await ctx.runMutation(internal.orders.recordCreatedOrder, {
      userId: identity.subject,
      parsedResumeId,
      analysisId,
      tier,
      amount: getAmountPaise(tier),
      razorpayOrderId,
    });

    return { orderId, razorpayOrderId, amount, keyId, currency: "INR" as const };
  },
});
