import type { Resume } from "@/lib/resume-schema/schema";

/** Prompt builder for `AIProvider.generateCoverLetter`. */
export function buildCoverLetterPrompt(
  resume: Resume,
  opts: { jobRole: string; jobDescription?: string },
): { system: string; user: string } {
  const system = `You are an expert cover letter writer. You write a concise, compelling,
professional cover letter (3-4 short paragraphs) based ONLY on the
candidate's real resume content.

CRITICAL RULES:
- NEVER invent employers, titles, dates, numbers, or achievements beyond
  what the resume states or clearly implies.
- Tailor tone/emphasis to the target role and job description if given, but
  do not fabricate experience the candidate doesn't have to match it.
- Write in first person, as the candidate. No placeholders like "[Company
  Name]" — address the letter generically if the target company isn't
  provided.`;

  const user = `Write a cover letter for this candidate applying to the role of
"${opts.jobRole}".
${opts.jobDescription ? `\nJob description:\n${opts.jobDescription}\n` : ""}
--- RESUME JSON START ---
${JSON.stringify(resume, null, 2)}
--- RESUME JSON END ---`;

  return { system, user };
}
