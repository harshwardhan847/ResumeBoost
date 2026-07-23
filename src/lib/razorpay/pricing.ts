/**
 * Server-side source of truth for ResumeBoost product tiers and pricing.
 *
 * IMPORTANT: Amounts must NEVER be trusted from the client. Any code that
 * needs to charge a customer must resolve the amount via `getAmountPaise`
 * (or the `TIERS` map) using a tier id received from the client — never a
 * raw amount.
 */

/**
 * The one-time purchase tiers offered by ResumeBoost. `intro` is the
 * first-time-only limited offer (see INTRO_TIER) — it delivers the same
 * optimized resume as `resume` but at a promotional price, and is enforced
 * server-side to a user's first purchase only.
 */
export type Tier =
  "intro" | "resume" | "resume_cover" | "career_pack" | "extra_analysis";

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
  intro: {
    id: "intro",
    name: "First Resume Fix",
    amountPaise: 2000,
    description:
      "Your first optimized, ATS-safe resume with every flagged issue fixed — first-time offer.",
    includes: [
      "Every flagged issue fixed",
      "ATS-optimized resume",
      "Downloadable PDF",
      "Downloadable DOCX",
    ],
  },
  resume: {
    id: "resume",
    name: "Resume Optimization",
    amountPaise: 2900,
    description: "AI-optimized resume tailored to your target role.",
    includes: ["Optimized resume", "Downloadable PDF", "Downloadable DOCX"],
  },
  resume_cover: {
    id: "resume_cover",
    name: "Resume + Cover Letter",
    amountPaise: 3900,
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
    amountPaise: 5900,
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
  // Bought when a user has used their free daily analysis and wants another.
  // Priced the same as a resume optimization. Grants one analysis credit that
  // bypasses the daily free cap (see convex/credits.ts).
  extra_analysis: {
    id: "extra_analysis",
    name: "Extra Analysis",
    amountPaise: 1000,
    description: "One more full resume analysis beyond your free daily limit.",
    includes: [
      "1 additional resume analysis",
      "Full scored report",
      "ATS + keyword breakdown",
    ],
  },
};

/** Price of one extra analysis (same as a resume optimization). */
export const EXTRA_ANALYSIS_PAISE = TIERS.extra_analysis.amountPaise;

/** Narrowing type guard for arbitrary strings coming from user input/requests. */
export function isTier(x: string): x is Tier {
  return Object.prototype.hasOwnProperty.call(TIERS, x);
}

/** The first-time-only promotional tier id (legacy — kept for historical
 * orders; new checkouts apply FIRST_PURCHASE_DISCOUNT_PAISE to a real tier). */
export const INTRO_TIER: Tier = "intro";

/**
 * The optimization tiers offered in checkout, in display order. `intro` and
 * `extra_analysis` are intentionally excluded — intro is now a first-purchase
 * discount applied to these, and extra_analysis is bought separately.
 */
export const OPTIMIZATION_TIERS: Tier[] = [
  "resume",
  "resume_cover",
  "career_pack",
];

/** Flat discount applied to a user's FIRST optimization purchase (₹9). Makes
 * the base `resume` tier ₹20 — the old intro price — for first-timers, and
 * gives the same saving on whichever tier they pick. */
export const FIRST_PURCHASE_DISCOUNT_PAISE = 900;

/**
 * The "compare at" price the intro offer is discounted from — shown struck
 * through in the UI. It's the standard `resume` tier price, so the saving is
 * always accurate against what the user would otherwise pay.
 */
export const INTRO_COMPARE_AT_PAISE = TIERS.resume.amountPaise;

/** Resolved price for a tier, honoring the first-purchase discount. */
export interface ResolvedPrice {
  amountPaise: number;
  /** Base price before discount, when a discount applied (for strikethrough). */
  compareAtPaise?: number;
}

/**
 * Authoritative price for a tier. On a first optimization purchase the flat
 * first-purchase discount is applied and the base price is returned as
 * `compareAtPaise`. `extra_analysis`/`intro` never discount here.
 */
export function priceFor(
  tier: Tier,
  opts: { firstPurchase?: boolean } = {}
): ResolvedPrice {
  const base = getAmountPaise(tier);
  const discountable =
    opts.firstPurchase && (OPTIMIZATION_TIERS as string[]).includes(tier);
  if (!discountable) return { amountPaise: base };
  const amountPaise = Math.max(0, base - FIRST_PURCHASE_DISCOUNT_PAISE);
  return { amountPaise, compareAtPaise: base };
}

/**
 * How long the on-screen intro-offer countdown runs, in milliseconds. The
 * clock is a client-side urgency window anchored per-analysis; when it lapses
 * the UI falls back to standard pricing. Kept here so copy and logic agree.
 */
export const INTRO_OFFER_WINDOW_MS = 15 * 60 * 1000;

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
