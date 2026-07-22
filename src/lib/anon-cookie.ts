/**
 * Anonymous session identity, used to track free-tier usage (and later
 * upload/analysis ownership) before a user signs in with Clerk. The id is
 * HMAC-signed so a client can't forge someone else's anonId when we merge
 * anonymous history into an account after sign-in (see convex/users.ts).
 *
 * Uses the Web Crypto API (not Node's `crypto` module) so the same code runs
 * in both `middleware.ts` (Edge runtime) and regular server/Node code.
 */

export const ANON_COOKIE_NAME = "rb_anon";
export const ANON_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

function getSecret(): string {
  const secret = process.env.ANON_SECRET;
  if (!secret) {
    throw new Error(
      "ANON_SECRET env var is not set — required to sign anonymous session ids."
    );
  }
  return secret;
}

async function getKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sign(value: string): Promise<string> {
  const key = await getKey();
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value)
  );
  return toHex(signature);
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createSignedAnonId(): Promise<string> {
  const id = crypto.randomUUID();
  const signature = await sign(id);
  return `${id}.${signature}`;
}

/** Returns the raw anonId if the signature is valid, otherwise null. */
export async function verifySignedAnonId(
  signed: string | undefined | null
): Promise<string | null> {
  if (!signed) return null;
  const [id, signature] = signed.split(".");
  if (!id || !signature) return null;
  const expected = await sign(id);
  return constantTimeEqual(expected, signature) ? id : null;
}
