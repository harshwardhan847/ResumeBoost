import type { Resume } from "@/lib/resume-schema/schema";

/**
 * Provider-agnostic AI contract for ResumeBoost. Every concrete provider
 * (OpenAI today, potentially others later) implements `AIProvider`. Call
 * sites must only ever depend on this file and `getAIProvider()` from
 * `./provider` — never import a concrete provider class directly.
 *
 * NOTE: `AnalysisResult.scores` and `suggestions` shapes below are validated
 * verbatim by a Convex mutation elsewhere in the app. Do not rename/add/
 * remove fields without coordinating with that mutation.
 */

export interface AnalysisResult {
  /** Each score is an integer 0-100. */
  scores: {
    interview: number;
    ats: number;
    keywordMatch: number;
    formatting: number;
    grammar: number;
    readability: number;
  };
  /** Keys like "contact", "summary", "experience", "projects", "skills", "education", "certifications". */
  sectionBreakdown: Record<string, { score: number; notes: string[] }>;
  suggestions: {
    id: string;
    category: string;
    severity: "low" | "medium" | "high";
    message: string;
    relatedSection?: string;
  }[];
}

export interface AnalyzeOptions {
  targetRole?: string;
  jobDescription?: string;
}

/** A single AI-generated gap-filling question shown after an analysis. */
export interface FollowupQuestion {
  id: string;
  question: string;
  /** Resume area the answer belongs to (see FOLLOWUP_SECTIONS). */
  section: string;
  /** When the question is about a specific role, the experience entry's id. */
  experienceId?: string;
}

export interface FollowupResult {
  questions: FollowupQuestion[];
}

export interface OptimizeOptions {
  mode: "resume" | "cv";
  targetRole?: string;
  jobDescription?: string;
}

export interface OptimizedResumeResult {
  resume: Resume;
  guardrail: { flagged: boolean; issues: string[] };
}

export interface CoverLetterResult {
  content: string;
}

export interface LinkedInResult {
  headline: string;
  about: string;
  skills: string[];
  summary: string;
}

export interface AIProviderMeta {
  provider: string;
  model: string;
  promptVersion: string;
}

export interface AIProvider {
  /** Extract a structured Resume from raw (unstructured) extracted text. */
  parseResume(rawText: string): Promise<Resume>;
  /** Score and critique an existing structured Resume, optionally vs a target role/JD. */
  analyzeResume(resume: Resume, opts?: AnalyzeOptions): Promise<AnalysisResult>;
  /** Generate gap-filling follow-up questions from a resume + its analysis. */
  generateFollowups(
    resume: Resume,
    analysis: AnalysisResult,
    opts?: AnalyzeOptions,
  ): Promise<FollowupResult>;
  /** Rewrite a Resume's text content in place, never fabricating new facts. */
  optimizeResume(resume: Resume, opts: OptimizeOptions): Promise<OptimizedResumeResult>;
  /** Generate a tailored cover letter from a Resume. */
  generateCoverLetter(
    resume: Resume,
    opts: { jobRole: string; jobDescription?: string },
  ): Promise<CoverLetterResult>;
  /** Generate LinkedIn profile copy from a Resume. */
  generateLinkedIn(resume: Resume): Promise<LinkedInResult>;

  readonly meta: AIProviderMeta;
}
