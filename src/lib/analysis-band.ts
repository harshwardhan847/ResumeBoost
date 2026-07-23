import type { AnalysisScores } from "@/lib/analysis-types";

/**
 * Deterministic score banding.
 *
 * The raw model scores are near-constant and not useful as a conversion
 * signal, so we remap them into a fixed band decided by the resume's origin:
 * a resume the user brought in scores low (it needs our help), while a resume
 * our AI produced scores high (proof the optimization worked).
 *
 * Banding preserves the model's *relative* ordering between dimensions (a raw
 * 80 still lands above a raw 40 within the band) and adds a small, stable
 * per-resume jitter seeded from the resume, so numbers vary believably between
 * resumes but never change across page loads for the same one.
 */

export type ScoreSource = "upload" | "manual" | "ai_optimized";

/** Headline `interview` band per source: [low, high] inclusive. */
const HEADLINE_BAND: Record<ScoreSource, [number, number]> = {
  upload: [42, 58],
  manual: [42, 58],
  ai_optimized: [90, 96],
};

/**
 * Secondary dimensions get a slightly wider band so the report doesn't look
 * suspiciously flat. Low sources sit in the "weak" zone, ai_optimized high.
 */
const SECONDARY_BAND: Record<ScoreSource, [number, number]> = {
  upload: [40, 62],
  manual: [40, 62],
  ai_optimized: [88, 97],
};

/** How many suggestions are shown in full before the rest are locked. */
export const PREVIEW_SUGGESTION_COUNT = 2;

const SECONDARY_KEYS: (keyof AnalysisScores)[] = [
  "ats",
  "keywordMatch",
  "formatting",
  "grammar",
  "readability",
];

/** Small, stable hash of a string → unsigned 32-bit int (FNV-1a). */
function hashString(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Map a raw 0-100 score into [low, high], preserving relative position, then
 * nudge it by a deterministic jitter derived from `seed` + `salt`.
 */
function toBand(
  raw: number,
  [low, high]: [number, number],
  seed: string,
  salt: string
): number {
  const span = high - low;
  const clampedRaw = Math.max(0, Math.min(100, raw));
  const base = low + (clampedRaw / 100) * span;
  // Jitter within roughly ±1/4 of the band, stable per (seed, salt).
  const jitterRange = span / 4;
  const t = (hashString(seed + ":" + salt) % 1000) / 1000; // [0, 1)
  const jitter = (t - 0.5) * 2 * jitterRange;
  const value = Math.round(base + jitter);
  return Math.max(low, Math.min(high, value));
}

/**
 * Remap all six analysis dimensions into the band for `source`. Returns a new
 * object; does not mutate the input.
 */
export function applyScoreBand(
  scores: AnalysisScores,
  source: ScoreSource,
  seed: string
): AnalysisScores {
  const headline = HEADLINE_BAND[source];
  const secondary = SECONDARY_BAND[source];
  const banded: AnalysisScores = {
    interview: toBand(scores.interview, headline, seed, "interview"),
    ats: scores.ats,
    keywordMatch: scores.keywordMatch,
    formatting: scores.formatting,
    grammar: scores.grammar,
    readability: scores.readability,
  };
  for (const key of SECONDARY_KEYS) {
    banded[key] = toBand(scores[key], secondary, seed, key);
  }
  return banded;
}

/** One section's score + notes, as produced by the analyzer. */
type SectionEntry = { score: number; notes: string[] };

/**
 * Remap every section's `score` into the same low/high band as the secondary
 * dimensions, so the section-by-section grid stays consistent with the banded
 * headline (otherwise raw section scores stay green while the headline is low).
 * Notes are preserved. Returns a new object; does not mutate the input.
 */
export function bandSectionScores(
  sectionBreakdown: Record<string, SectionEntry>,
  source: ScoreSource,
  seed: string
): Record<string, SectionEntry> {
  const band = SECONDARY_BAND[source];
  const out: Record<string, SectionEntry> = {};
  for (const [key, entry] of Object.entries(sectionBreakdown)) {
    out[key] = {
      score: toBand(entry.score, band, seed, `section:${key}`),
      notes: entry.notes,
    };
  }
  return out;
}
