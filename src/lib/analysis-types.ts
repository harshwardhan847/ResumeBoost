/** Shared shapes for the analysis report UI. These mirror what
 * convex/analyses.ts stores and what src/lib/ai returns. */

export interface AnalysisScores {
  interview: number;
  ats: number;
  keywordMatch: number;
  formatting: number;
  grammar: number;
  readability: number;
}

export interface AnalysisSuggestion {
  id: string;
  category: string;
  severity: "low" | "medium" | "high";
  message: string;
  relatedSection?: string;
  /** True when the fix is withheld behind the paywall — `message` is masked. */
  locked?: boolean;
}

export type SectionBreakdown = Record<
  string,
  { score: number; notes: string[] }
>;

export const SCORE_LABELS: Record<keyof AnalysisScores, string> = {
  interview: "Interview score",
  ats: "ATS compatibility",
  keywordMatch: "Keyword match",
  formatting: "Formatting",
  grammar: "Grammar",
  readability: "Readability",
};

export function scoreTone(score: number): "good" | "ok" | "weak" {
  if (score >= 75) return "good";
  if (score >= 50) return "ok";
  return "weak";
}
