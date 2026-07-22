import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

/**
 * Web Crypto HMAC-SHA256 verify. Convex HTTP actions run in the isolate
 * runtime (Web APIs), not Node — so we can't use the node-crypto verifier in
 * src/lib/razorpay here. This mirrors that logic with crypto.subtle.
 * Set RAZORPAY_WEBHOOK_SECRET in the Convex deployment env:
 *   npx convex env set RAZORPAY_WEBHOOK_SECRET <secret>
 */
async function verifyRazorpaySignature(
  rawBody: string,
  signature: string,
  secret: string
): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(rawBody)
  );
  const expected = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  return diff === 0;
}

const razorpayWebhook = httpAction(async (ctx, request) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[razorpay webhook] RAZORPAY_WEBHOOK_SECRET not set");
    return new Response("Webhook not configured", { status: 500 });
  }

  // Must read the raw body BEFORE parsing — signature is over exact bytes.
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  const valid = await verifyRazorpaySignature(rawBody, signature, secret);
  if (!valid) {
    return new Response("Invalid signature", { status: 400 });
  }

  let event: {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string } };
      order?: { entity?: { id?: string } };
    };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }

  if (event.event === "payment.captured" || event.event === "order.paid") {
    const payment = event.payload?.payment?.entity;
    const razorpayOrderId =
      payment?.order_id ?? event.payload?.order?.entity?.id;
    const razorpayPaymentId = payment?.id;

    if (razorpayOrderId && razorpayPaymentId) {
      // markPaid is idempotent — duplicate deliveries for a paid order no-op.
      await ctx.runMutation(internal.orders.markPaid, {
        razorpayOrderId,
        razorpayPaymentId,
      });
    }
  }

  // Always 2xx quickly for handled/ignored events so Razorpay stops retrying.
  return new Response("ok", { status: 200 });
});

const http = httpRouter();
http.route({ path: "/razorpay/webhook", method: "POST", handler: razorpayWebhook });

export default http;
