import type { Resume } from "@/lib/resume-schema/schema";

/** Prompt builder for `AIProvider.generateLinkedIn`. */
export function buildLinkedInPrompt(resume: Resume): { system: string; user: string } {
  const system = `You are an expert LinkedIn profile writer. You generate a headline, an
"About" section, a summary, and a list of skills to feature, based ONLY on
the candidate's real resume content.

CRITICAL RULES:
- NEVER invent employers, titles, dates, numbers, or achievements beyond
  what the resume states or clearly implies.
- "skills" must only include skills that already appear in the resume's
  skills section (or are unambiguously named in experience/project bullets)
  — do not suggest skills the candidate hasn't demonstrated.
- Headline: one line, punchy, role/seniority + specialty framing.
- About: first-person, 2-4 short paragraphs.
- Summary: a shorter (1-2 sentence) distillation, usable as a card/preview blurb.`;

  const user = `Generate LinkedIn profile copy for this candidate.

--- RESUME JSON START ---
${JSON.stringify(resume, null, 2)}
--- RESUME JSON END ---`;

  return { system, user };
}
