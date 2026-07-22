/**
 * Server-side source of truth for ResumeBoost product tiers and pricing.
 *
 * IMPORTANT: Amounts must NEVER be trusted from the client. Any code that
 * needs to charge a customer must resolve the amount via `getAmountPaise`
 * (or the `TIERS` map) using a tier id received from the client — never a
 * raw amount.
 */

/** The three one-time purchase tiers offered by ResumeBoost. */
export type Tier = "resume" | "resume_cover" | "career_pack";

/** Static metadata describing a purchasable tier. */
export interface TierInfo {
  id: Tier;
  name: string;
  /** Price in paise (1 INR = 100 paise). */
  amountPaise: number;
  description: string;
  /** Human-readable list of what's included in this tier. */
  includes: string[];
}

/**
 * All purchasable tiers, keyed by tier id. This is the single source of
 * truth for pricing — do not duplicate prices elsewhere.
 */
export const TIERS: Record<Tier, TierInfo> = {
  resume: {
    id: "resume",
    name: "Resume Optimization",
    amountPaise: 4900,
    description: "AI-optimized resume tailored to your target role.",
    includes: ["Optimized resume", "Downloadable PDF", "Downloadable DOCX"],
  },
  resume_cover: {
    id: "resume_cover",
    name: "Resume + Cover Letter",
    amountPaise: 7900,
    description:
      "AI-optimized resume plus a tailored cover letter for your application.",
    includes: [
      "Optimized resume",
      "Downloadable PDF",
      "Downloadable DOCX",
      "Tailored cover letter",
    ],
  },
  career_pack: {
    id: "career_pack",
    name: "Career Pack",
    amountPaise: 9900,
    description:
      "The complete package: optimized resume, cover letter, and a full LinkedIn refresh.",
    includes: [
      "Optimized resume",
      "Downloadable PDF",
      "Downloadable DOCX",
      "Tailored cover letter",
      "LinkedIn headline",
      "LinkedIn about/summary",
      "Skills optimization",
    ],
  },
};

/** Narrowing type guard for arbitrary strings coming from user input/requests. */
export function isTier(x: string): x is Tier {
  return Object.prototype.hasOwnProperty.call(TIERS, x);
}

/**
 * Returns the authoritative price (in paise) for a tier.
 * Throws on an unknown tier — callers must validate with `isTier` first if
 * the tier originates from untrusted input and a thrown error is undesired.
 */
export function getAmountPaise(tier: Tier): number {
  const info = TIERS[tier];
  if (!info) {
    throw new Error(`Unknown pricing tier: ${String(tier)}`);
  }
  return info.amountPaise;
}
