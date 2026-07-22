/**
 * Lazily-constructed, memoized Razorpay SDK client, plus a helper for
 * creating orders using the SERVER-computed price (never client-supplied).
 *
 * Intended to be called from a Convex action (server-side only). Do not
 * import this module in client/browser code.
 */
import Razorpay from "razorpay";
import { getAmountPaise, type Tier } from "./pricing";

let cachedClient: Razorpay | null = null;

/**
 * Returns a memoized Razorpay client, constructing it lazily on first use.
 * Throws a clear error if `RAZORPAY_KEY_ID` or `RAZORPAY_KEY_SECRET` are
 * missing — this only happens when the client is actually needed, so the
 * module remains safe to import at build/import time even with empty env
 * placeholders.
 */
export function getRazorpayClient(): Razorpay {
  if (cachedClient) return cachedClient;

  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    throw new Error(
      "Razorpay client is not configured: RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must both be set."
    );
  }

  cachedClient = new Razorpay({ key_id, key_secret });
  return cachedClient;
}

/** Result of creating a Razorpay order. */
export interface CreateRazorpayOrderResult {
  razorpayOrderId: string;
  amount: number;
  currency: "INR";
  /** Public key id, safe to hand to the client for Razorpay Checkout. */
  keyId: string;
}

/**
 * Creates a Razorpay order for the given tier.
 *
 * The charged amount is ALWAYS computed server-side via `getAmountPaise` —
 * the caller cannot influence the amount, only the `tier` selection, the
 * `receipt` identifier, and optional `notes` metadata.
 */
export async function createRazorpayOrder(params: {
  tier: Tier;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<CreateRazorpayOrderResult> {
  const client = getRazorpayClient();
  const amount = getAmountPaise(params.tier);

  const order = await client.orders.create({
    amount,
    currency: "INR",
    receipt: params.receipt,
    notes: params.notes,
  });

  return {
    razorpayOrderId: order.id,
    amount,
    currency: "INR",
    keyId: process.env.RAZORPAY_KEY_ID as string,
  };
}
