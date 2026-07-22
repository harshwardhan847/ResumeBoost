import type { Resume } from "@/lib/resume-schema/schema";
import { renderScoringDimensionsForAnalysis } from "./rubric";

export interface AnalyzeContext {
  targetRole?: string;
  jobDescription?: string;
}

/** Prompt builder for `AIProvider.analyzeResume`. */
export function buildAnalyzeResumePrompt(
  resume: Resume,
  ctx: AnalyzeContext = {},
): { system: string; user: string } {
  const targeting =
    ctx.targetRole || ctx.jobDescription
      ? `\n\nThis resume is being targeted at a specific role. Score every
dimension (especially interview, keywordMatch, and ats) RELATIVE TO THIS
TARGET — how well the resume fits THIS role — and make suggestions that close
the gap to it.${ctx.targetRole ? `\n- Target role: ${ctx.targetRole}` : ""}${
          ctx.jobDescription
            ? `\n- Target job description:\n${ctx.jobDescription}`
            : ""
        }`
      : "";

  const system = `You are an expert resume reviewer, ATS (Applicant Tracking System) auditor,
and interview coach. You score and critique resumes honestly and
constructively.${targeting}

Score each of these dimensions from 0-100 (integers only):
${renderScoringDimensionsForAnalysis()}

For sectionBreakdown, score and give 1-4 short, specific notes for each of:
contact, summary, experience, projects, skills, education, certifications.
If a section is empty/missing, score it low and say so plainly rather than
inventing content that would justify a higher score.

For suggestions, give concrete, actionable improvement items. Do not suggest
adding specific facts, numbers, or achievements that are not already implied
by the resume — suggest categories of improvement (e.g. "quantify the impact
of this bullet") rather than inventing the quantity yourself.`;

  const user = `Analyze the following resume (as structured JSON) and return your
assessment.

--- RESUME JSON START ---
${JSON.stringify(resume, null, 2)}
--- RESUME JSON END ---`;

  return { system, user };
}
