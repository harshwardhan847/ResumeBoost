import type { Resume } from "@/lib/resume-schema/schema";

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
- interview: likelihood this resume leads to an interview for a competitive role.
- ats: how well this resume would parse/score in a typical ATS.
- keywordMatch: presence of strong, role-relevant keywords and skills.
- formatting: structural clarity (assume plain-text rendering, judge structure/order/consistency only).
- grammar: grammatical correctness and consistent tense/voice.
- readability: clarity and concision of the writing.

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
