import type { AnalysisScores } from "@/lib/analysis-types";

/**
 * The single source of truth for the six resume scoring dimensions.
 *
 * The analyzer ({@link buildAnalyzeResumePrompt}) uses `scoreDescription` to
 * tell the model HOW each dimension is judged; the optimizer
 * ({@link buildOptimizeResumePrompt}) uses `optimizeGuidance` to tell the
 * model WHAT to do to earn a high score on the same dimension. Keeping both
 * derived from one list is what keeps generated resumes genuinely scoring
 * well when re-run through the analyzer — the writer is aiming at the exact
 * rubric the grader uses, rather than a hidden signal that fakes the number.
 *
 * The `key`s and their order mirror `AnalysisScores` /
 * `AnalysisAISchema.scores`; keep them in sync.
 */
export interface ScoringDimension {
  key: keyof AnalysisScores;
  /** How the analyzer judges this dimension (0-100). */
  scoreDescription: string;
  /** What the optimizer should do to legitimately maximize this dimension. */
  optimizeGuidance: string;
}

export const SCORING_DIMENSIONS: readonly ScoringDimension[] = [
  {
    key: "interview",
    scoreDescription:
      "likelihood this resume leads to an interview for a competitive role.",
    optimizeGuidance:
      "Lead every bullet with a strong action verb and foreground concrete impact/outcomes that are already present in the text; cut throat-clearing so a recruiter grasps the candidate's value in a 6-second skim.",
  },
  {
    key: "ats",
    scoreDescription:
      "how well this resume would parse/score in a typical ATS.",
    optimizeGuidance:
      "Keep wording plain and parseable: spell out an acronym on first use alongside its abbreviation, avoid decorative characters, and phrase skills/tools as standard industry terms rather than clever paraphrases.",
  },
  {
    key: "keywordMatch",
    scoreDescription:
      "presence of strong, role-relevant keywords and skills.",
    optimizeGuidance:
      "Surface the role-relevant skills, tools, and domain terms that the candidate's own text already demonstrates — using the standard name for each — and weave them naturally into bullets and the skills grouping. Never add a keyword the candidate has not actually shown.",
  },
  {
    key: "formatting",
    scoreDescription:
      "structural clarity (assume plain-text rendering, judge structure/order/consistency only).",
    optimizeGuidance:
      "Keep bullets structurally parallel and consistent in tense; order sections and skill groups to foreground the candidate's strongest, most role-relevant material first.",
  },
  {
    key: "grammar",
    scoreDescription:
      "grammatical correctness and consistent tense/voice.",
    optimizeGuidance:
      "Fix any grammar issues and keep tense/voice consistent: past tense for prior roles, present for the current role, no first-person pronouns.",
  },
  {
    key: "readability",
    scoreDescription: "clarity and concision of the writing.",
    optimizeGuidance:
      "Tighten every line: one idea per bullet, aim for roughly one line (never more than two), and cut filler, weak qualifiers ('responsible for', 'helped to', 'various', 'successfully'), and redundant words. Shorter and sharper always beats longer.",
  },
];

/** Numbered "Score each dimension" block for the analyzer prompt. */
export function renderScoringDimensionsForAnalysis(): string {
  return SCORING_DIMENSIONS.map(
    (d) => `- ${d.key}: ${d.scoreDescription}`,
  ).join("\n");
}

/** "Write to maximize these dimensions" block for the optimizer prompt. */
export function renderScoringDimensionsForOptimize(): string {
  return SCORING_DIMENSIONS.map(
    (d) => `- ${d.key}: ${d.optimizeGuidance}`,
  ).join("\n");
}
