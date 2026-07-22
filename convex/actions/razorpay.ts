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
    // Absent for an "extra_analysis" credit purchase.
    parsedResumeId: v.optional(v.id("parsedResumes")),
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

    // Optimization tiers must reference a resume to optimize; only the
    // credit-purchase tier may omit it.
    if (tier !== "extra_analysis" && !parsedResumeId) {
      throw new Error("A resume is required for this purchase.");
    }

    // The `intro` price is a first-purchase-only promotion. Enforce it here so
    // the discounted amount can never be charged twice, regardless of the UI.
    if (tier === "intro") {
      const hasPaid = await ctx.runQuery(internal.orders.userHasPaidOrder, {
        userId: identity.subject,
      });
      if (hasPaid) {
        throw new Error(
          "The first-time offer has already been used on this account."
        );
      }
    }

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
