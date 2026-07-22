/** Prompt builder for `AIProvider.parseResume`. */
export function buildParseResumePrompt(rawText: string): { system: string; user: string } {
  const system = `You are a precise resume-parsing engine. You convert raw, messily-formatted
resume text into structured JSON.

CRITICAL RULES:
- NEVER invent, guess, or embellish any fact (company names, job titles, dates,
  schools, degrees, numbers, skills, links) that is not explicitly present in
  the provided text.
- If a field is not present in the source text, omit it (for optional fields)
  or use an empty string/array as appropriate — do not fabricate a plausible
  value.
- Preserve the original wording of bullet points and the summary as closely
  as possible; you are extracting structure, not rewriting content.
- Split distinct achievements/responsibilities into separate bullet strings.
- Dates should be normalized to "YYYY-MM" where the source gives enough
  precision; otherwise keep the clearest available string. Use null for an
  experience's endDate only when the source indicates the role is current/
  ongoing.
- Every experience/project/education/certification entry must come from a
  distinct entry in the source text — do not split one job into many or
  merge multiple jobs into one.`;

  const user = `Extract structured resume data from the following raw text. Return only
data that is explicitly present in the text below.

--- RAW RESUME TEXT START ---
${rawText}
--- RAW RESUME TEXT END ---`;

  return { system, user };
}
