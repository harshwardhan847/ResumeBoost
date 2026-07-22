import type { Resume } from "@/lib/resume-schema/schema";

/**
 * ============================================================================
 * BEST-EFFORT, DEFENSE-IN-DEPTH FACT VALIDATION
 * ============================================================================
 * This module is NOT the primary "never fabricate" guarantee. The primary
 * guarantee is structural and lives in `src/lib/ai/optimize/splice.ts`: the
 * model is never shown (and therefore can never invent) identity fields like
 * employer, role, institution, degree, or dates, because only rewritable
 * leaf text (summary/bullets/skills) is ever sent to it.
 *
 * This module is a secondary, heuristic check applied to the leaf text the
 * model *is* allowed to rewrite, to catch cases where the model invents a
 * new fact inside a rewritten sentence (e.g. changing "improved performance"
 * to "improved performance by 40% at Google"). It works by:
 *   1. Extracting "candidate new facts" from the rewritten text — standalone
 *      numbers/percentages/currency figures, and multi-word Capitalized
 *      phrases (a crude proper-noun heuristic).
 *   2. Checking each candidate for support in the original resume text via
 *      loose, normalized (case/whitespace-insensitive) substring matching.
 *
 * This WILL have false positives (legitimate paraphrases that happen to
 * introduce a capitalized phrase already implied by context, e.g. spelling
 * out an acronym) and false negatives (a fabrication that reuses words/
 * numbers already present elsewhere in the resume, or a single-word invented
 * proper noun, which the multi-word heuristic won't catch). Treat any
 * "flagged" result as a signal worth reverting-to-be-safe, not as proof of
 * fabrication, and do not use this module as the sole safeguard anywhere.
 */

export interface FactValidationResult {
  ok: boolean;
  issues: string[];
}

/** Lowercase + collapse whitespace for loose matching. */
function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Standalone numeric figures: "40%", "$1,200", "3.5", "10x", etc. */
const NUMBER_PATTERN = /\$?\d[\d,]*\.?\d*\s?(%|x)?/g;

/** Two-or-more consecutive Capitalized words — a crude proper-noun heuristic. */
const PROPER_NOUN_PATTERN = /\b[A-Z][a-zA-Z0-9&.]*(?:\s+[A-Z][a-zA-Z0-9&.]*)+\b/g;

/** Common sentence-starters that are capitalized but aren't proper nouns. */
const NOT_PROPER_NOUN_STARTS = new Set([
  "The",
  "A",
  "An",
  "This",
  "That",
  "These",
  "Those",
  "I",
  "We",
  "In",
  "On",
  "At",
  "For",
  "With",
  "And",
  "Or",
  "But",
  "To",
  "As",
  "By",
]);

function extractNumberCandidates(text: string): string[] {
  const matches = text.match(NUMBER_PATTERN) ?? [];
  return Array.from(
    new Set(
      matches
        .map((m) => m.trim())
        .filter((m) => m.replace(/[^\d]/g, "").length >= 2), // ignore single-digit noise
    ),
  );
}

function extractProperNounCandidates(text: string): string[] {
  const matches = text.match(PROPER_NOUN_PATTERN) ?? [];
  return Array.from(
    new Set(matches.filter((m) => !NOT_PROPER_NOUN_STARTS.has(m.split(" ")[0]))),
  );
}

function numberSupportedBySource(candidate: string, normalizedSource: string): boolean {
  const digits = candidate.replace(/[^\d]/g, "");
  if (!digits) return true;
  return normalizedSource.includes(digits);
}

function phraseSupportedBySource(candidate: string, normalizedSource: string): boolean {
  const tokens = normalize(candidate)
    .split(" ")
    .filter((t) => t.length > 2); // drop short/insignificant tokens
  if (tokens.length === 0) return true;
  return tokens.every((t) => normalizedSource.includes(t));
}

/**
 * Check a single piece of rewritten text (a bullet or the summary) for
 * candidate "new facts" unsupported by the original resume text. See the
 * module-level doc comment for the (significant) limitations of this check.
 */
export function validateRewrittenText(
  originalResumeText: string,
  rewritten: string,
): FactValidationResult {
  const normalizedSource = normalize(originalResumeText);
  const issues: string[] = [];

  for (const candidate of extractNumberCandidates(rewritten)) {
    if (!numberSupportedBySource(candidate, normalizedSource)) {
      issues.push(`Unverified figure "${candidate}" does not appear in the original resume.`);
    }
  }

  for (const candidate of extractProperNounCandidates(rewritten)) {
    if (!phraseSupportedBySource(candidate, normalizedSource)) {
      issues.push(`Unverified phrase "${candidate}" does not appear in the original resume.`);
    }
  }

  return { ok: issues.length === 0, issues };
}

/**
 * Flatten a `Resume` into one searchable text blob — the "original" side of
 * every `validateRewrittenText` comparison during optimization.
 */
export function flattenResumeToText(resume: Resume): string {
  const parts: string[] = [];

  parts.push(resume.contact.fullName, resume.contact.email);
  if (resume.contact.phone) parts.push(resume.contact.phone);
  if (resume.contact.location) parts.push(resume.contact.location);
  for (const link of resume.contact.links) parts.push(link.label, link.url);

  parts.push(resume.summary.text);

  for (const exp of resume.experience) {
    parts.push(exp.company, exp.role);
    if (exp.location) parts.push(exp.location);
    parts.push(exp.startDate);
    if (exp.endDate) parts.push(exp.endDate);
    for (const bullet of exp.bullets) parts.push(bullet.text);
  }

  for (const proj of resume.projects) {
    parts.push(proj.name);
    if (proj.description) parts.push(proj.description);
    parts.push(...proj.techStack);
    for (const bullet of proj.bullets) parts.push(bullet.text);
  }

  for (const edu of resume.education) {
    parts.push(edu.institution, edu.degree);
    if (edu.field) parts.push(edu.field);
    if (edu.gpa) parts.push(edu.gpa);
    parts.push(...edu.highlights);
  }

  for (const group of resume.skills) {
    parts.push(group.label, ...group.items);
  }

  for (const cert of resume.certifications) {
    parts.push(cert.name);
    if (cert.issuer) parts.push(cert.issuer);
  }

  return parts.join("\n");
}
