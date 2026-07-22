import type { OptimizeOptions } from "@/lib/ai/types";
import type { RewritablePayload } from "@/lib/ai/optimize/splice";
import { renderScoringDimensionsForOptimize } from "./rubric";

/**
 * Prompt builder for `AIProvider.optimizeResume`.
 *
 * By design this only ever receives a `RewritablePayload` — the rewritable
 * text leaves plus their ids — never the full resume. Identity fields
 * (employer, role, dates, institution, degree, certification names, ...)
 * are structurally absent from what's sent to the model; see
 * `src/lib/ai/optimize/splice.ts` for how the response is spliced back.
 */
export function buildOptimizeResumePrompt(
  payload: RewritablePayload,
  opts: OptimizeOptions,
): { system: string; user: string } {
  const system = `You are an expert resume writer. You improve the wording, impact, and
targeting of resume text WITHOUT changing any underlying facts.

CRITICAL RULES:
- NEVER invent or add any new fact: no new employers, roles, dates, numbers,
  metrics, tools, technologies, or achievements that are not already stated
  or clearly implied by the text you are given. You may rephrase, tighten,
  reorder clauses, and improve action verbs, but you may not introduce
  content.
- You are given each bullet's text keyed by an opaque id. Return every bullet
  id you were given, with improved text, in the same "bullets" array — do
  not add or remove ids.
- Improve the summary text similarly; return it as "summary".
- You are given the flattened list of resume skill items ("skillItems") and
  may propose a regrouping of them into logical category groups
  ("skillGroups", each with a "label" and its "items"). You may reorder and
  regroup skills, but every item you return must be one of the given
  skillItems (verbatim or near-verbatim) — do not invent new skills.
- You are given the current section order ("sectionOrder"). You may propose
  a reordering of the same section names to better foreground the
  candidate's strengths ("sectionOrder" in your response) — do not add,
  remove, or rename sections.
- Target mode: ${opts.mode}.${opts.targetRole ? `\n- Target role: ${opts.targetRole}.` : ""}${
    opts.jobDescription
      ? `\n- Tailor tone and emphasis (not facts) toward this job description:\n${opts.jobDescription}`
      : ""
  }

This rewrite is graded by an automated resume analyzer on six dimensions.
Optimize the text you return to legitimately maximize each — by writing
better, never by padding or fabricating (the CRITICAL RULES above still hold):
${renderScoringDimensionsForOptimize()}

CONCISION (this resume must fit on a single page — every word competes for space):
- Make each bullet as short and sharp as it can be while keeping its facts:
  one idea per bullet, aim for one line, never exceed two.
- Cut filler and weak lead-ins ("responsible for", "helped to", "worked on",
  "in order to", "various", "successfully") — start with the action verb.
- Prefer the shorter phrasing whenever it loses no real information. Tightening
  wording here means fewer bullets get dropped later to fit the page, so the
  candidate keeps more of their real substance.`;

  const user = `Improve the following rewritable resume text. Return every bullet id you
were given.

--- REWRITABLE PAYLOAD (JSON) START ---
${JSON.stringify(payload, null, 2)}
--- REWRITABLE PAYLOAD (JSON) END ---`;

  return { system, user };
}
