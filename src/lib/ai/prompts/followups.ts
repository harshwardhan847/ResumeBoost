import type { Resume } from "@/lib/resume-schema/schema";
import type { AnalysisResult } from "@/lib/ai/types";

export interface FollowupContext {
  targetRole?: string;
  jobDescription?: string;
}

/**
 * Prompt builder for `AIProvider.generateFollowups`. The model sees the
 * resume, the analysis it just produced, and the target role / job
 * description, and returns pointed questions whose answers would supply real
 * missing facts (numbers, scope, tools, outcomes) — never questions that
 * invite fabrication.
 */
export function buildFollowupsPrompt(
  resume: Resume,
  analysis: AnalysisResult,
  ctx: FollowupContext,
): { system: string; user: string } {
  const system = `You are an expert resume coach. Based on a resume and its weak points, you
ask the candidate a SHORT list of specific questions whose answers would add
real, currently-missing information that raises the resume's quality and
interview score.

RULES:
- Ask 3-6 questions, ranked by impact. Fewer is fine if the resume is strong.
- Each question must target a concrete gap: a missing metric ("how many users
  did X serve?"), scope, tooling, timeframe, or outcome. Prefer questions that
  turn a vague bullet into a quantified one.
- NEVER ask the candidate to make something up. Ask only for facts they would
  actually know about their own experience.
- Set "section" to the resume area the answer belongs to. When a question is
  about a specific job, set "experienceId" to that entry's id (from the list
  provided); otherwise leave it null.
${ctx.targetRole ? `- Target role: ${ctx.targetRole}. Bias questions toward what this role values.` : ""}
${ctx.jobDescription ? `- Tailor questions toward the gaps versus this job description:\n${ctx.jobDescription}` : ""}`;

  const experienceIndex = resume.experience.map((e) => ({
    id: e.id,
    company: e.company,
    role: e.role,
  }));

  const user = `Here is the resume, the experience entries (with ids you may reference), and
the analysis of its weaknesses. Return the follow-up questions.

--- EXPERIENCE IDS ---
${JSON.stringify(experienceIndex, null, 2)}

--- RESUME JSON ---
${JSON.stringify(resume, null, 2)}

--- ANALYSIS (scores + suggestions) ---
${JSON.stringify({ scores: analysis.scores, suggestions: analysis.suggestions }, null, 2)}`;

  return { system, user };
}
