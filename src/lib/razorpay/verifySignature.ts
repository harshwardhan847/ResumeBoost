/**
 * Pure, dependency-light signature verification for Razorpay webhooks and
 * checkout callbacks. Uses only Node's built-in `crypto` module so it can
 * run inside a Convex HTTP action.
 *
 * Both functions are constant-time (via `crypto.timingSafeEqual`) and never
 * throw on a bad/malformed signature — they return `false`. They only throw
 * when the secret required to compute the expected signature is missing,
 * since that indicates a misconfiguration rather than an invalid request.
 */
import { createHmac, timingSafeEqual } from "crypto";

/**
 * Constant-time hex-digest comparison. Returns false (never throws) on any
 * mismatch, including malformed/wrong-length input.
 */
function safeCompareHex(expectedHex: string, actualHex: string): boolean {
  try {
    const expectedBuf = Buffer.from(expectedHex, "hex");
    const actualBuf = Buffer.from(actualHex, "hex");
    if (
      expectedBuf.length === 0 ||
      actualBuf.length === 0 ||
      expectedBuf.length !== actualBuf.length
    ) {
      return false;
    }
    return timingSafeEqual(expectedBuf, actualBuf);
  } catch {
    // Any unexpected error while parsing/comparing means "not verified".
    return false;
  }
}

/**
 * Verifies a Razorpay webhook payload signature.
 *
 * Computes HMAC-SHA256 of `rawBody` using the webhook secret (hex digest)
 * and compares it to `signature` (the `X-Razorpay-Signature` header value)
 * in constant time.
 *
 * @throws if `secret` (default `process.env.RAZORPAY_WEBHOOK_SECRET`) is missing.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  secret: string | undefined = process.env.RAZORPAY_WEBHOOK_SECRET
): boolean {
  if (!secret) {
    throw new Error(
      "RAZORPAY_WEBHOOK_SECRET is not configured; cannot verify webhook signature."
    );
  }
  if (!signature) return false;

  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeCompareHex(expected, signature);
}

/**
 * Verifies the signature returned by Razorpay Checkout after a successful
 * payment (`razorpay_signature`).
 *
 * Computes HMAC-SHA256 of `${orderId}|${paymentId}` using the account key
 * secret (hex digest) and compares it to `signature` in constant time.
 *
 * @throws if `secret` (default `process.env.RAZORPAY_KEY_SECRET`) is missing.
 */
export function verifyPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  secret?: string;
}): boolean {
  const secret = params.secret ?? process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new Error(
      "RAZORPAY_KEY_SECRET is not configured; cannot verify payment signature."
    );
  }
  if (!params.signature) return false;

  const payload = `${params.orderId}|${params.paymentId}`;
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  return safeCompareHex(expected, params.signature);
}
