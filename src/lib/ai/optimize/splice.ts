import { SECTION_NAMES, type Resume, type SectionName } from "@/lib/resume-schema/schema";
import { flattenResumeToText, validateRewrittenText } from "@/lib/ai/guardrails/factValidation";
import type { OptimizeOptions } from "@/lib/ai/types";
import type { OptimizeWritableAI } from "@/lib/ai/schemas/optimize";

/**
 * ============================================================================
 * THE STRUCTURAL "NEVER FABRICATE" GUARANTEE
 * ============================================================================
 * `optimizeResume` never hands the model a full `Resume` to rewrite freely.
 * It only ever sends the *rewritable leaves* — `summary.text`, each bullet's
 * `text`, and the flattened `skills[].items` — each tagged by an id the
 * provider already assigned. Company names, roles, dates, institutions,
 * degrees, and certification identities are never serialized into the
 * prompt, so the model has no way to fabricate or alter them: this module
 * builds the final resume by deep-cloning the ORIGINAL and splicing ONLY
 * those rewritten text fields back in by id. Every non-text-leaf field on
 * every entity is copied verbatim from the original.
 *
 * Two extra structural checks close the remaining gaps a naive splice would
 * leave open:
 *   - `reconcileSkillGroups` rejects any returned skill item that isn't a
 *     normalized match for something in the original flattened skill set —
 *     the model may reorder/regroup skills, never invent new ones.
 *   - `reconcileSectionOrder` only accepts a returned `sectionOrder` if it is
 *     an exact permutation of the original; otherwise the original order is
 *     kept.
 *
 * `factValidation.ts`'s `validateRewrittenText` is layered on top of all of
 * this (see `applyOptimizeGuardrail` below) as a best-effort second line of
 * defense against fabricated claims hiding *inside* otherwise-legitimate
 * rewritten sentences (e.g. an invented number or employer name folded into
 * a bullet). It is not a replacement for the structural guarantee above.
 */

export interface RewritableBullet {
  id: string;
  text: string;
}

export interface RewritablePayload {
  summary: string;
  bullets: RewritableBullet[];
  skillItems: string[];
  sectionOrder: string[];
}

/** The pseudo-id used for the single (id-less) summary leaf. */
export const SUMMARY_LEAF_ID = "summary" as const;

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Build the payload sent to the model: only the rewritable text leaves of a
 * resume, plus the ids needed to splice responses back in. No identity
 * fields (company, role, dates, institution, degree, ...) are included.
 */
export function buildRewritablePayload(resume: Resume): RewritablePayload {
  const bullets: RewritableBullet[] = [];
  for (const exp of resume.experience) {
    for (const bullet of exp.bullets) bullets.push({ id: bullet.id, text: bullet.text });
  }
  for (const proj of resume.projects) {
    for (const bullet of proj.bullets) bullets.push({ id: bullet.id, text: bullet.text });
  }

  return {
    summary: resume.summary.text,
    bullets,
    skillItems: resume.skills.flatMap((group) => group.items),
    sectionOrder: [...resume.meta.sectionOrder],
  };
}

function normalizeSkill(item: string): string {
  return item.trim().toLowerCase();
}

/**
 * Reconcile the model's proposed skill regrouping against the original set.
 * Any proposed item that doesn't normalize-match an original item is
 * dropped (structurally impossible to fabricate a new skill). If, after
 * filtering, the proposal no longer covers every original item (the model
 * dropped legitimate content) or ends up empty, the original groups are
 * kept untouched — losing real content is worse than ignoring a bad
 * regrouping.
 */
export function reconcileSkillGroups(
  originalGroups: Resume["skills"],
  proposed: { label: string; items: string[] }[],
): Resume["skills"] {
  const originalItems = originalGroups.flatMap((group) => group.items);
  const originalNormalizedSet = new Set(originalItems.map(normalizeSkill));

  const filteredGroups = proposed
    .map((group) => ({
      label: group.label,
      items: Array.from(
        new Set(group.items.filter((item) => originalNormalizedSet.has(normalizeSkill(item)))),
      ),
    }))
    .filter((group) => group.items.length > 0);

  const proposedNormalizedSet = new Set(
    filteredGroups.flatMap((group) => group.items.map(normalizeSkill)),
  );
  const coversAllOriginalItems = originalItems.every((item) =>
    proposedNormalizedSet.has(normalizeSkill(item)),
  );

  if (!coversAllOriginalItems || filteredGroups.length === 0) {
    return deepClone(originalGroups);
  }

  return filteredGroups.map((group, index) => ({
    id: crypto.randomUUID(),
    label: group.label,
    items: group.items,
    order: index,
  }));
}

/**
 * A proposed `sectionOrder` is only honored if it is an exact permutation of
 * the original (same set of valid section names, reordered). Anything else
 * (missing/extra/invalid names) falls back to the original order.
 */
export function reconcileSectionOrder(
  original: readonly SectionName[],
  proposed: string[],
): SectionName[] {
  const validNames = new Set<string>(SECTION_NAMES);
  const isValidSectionName = (s: string): s is SectionName => validNames.has(s);

  const sameLength = proposed.length === original.length;
  const allValid = proposed.every(isValidSectionName);
  const sameSet =
    sameLength &&
    new Set(proposed).size === new Set(original).size &&
    original.every((s) => proposed.includes(s));

  if (!sameLength || !allValid || !sameSet) {
    return [...original];
  }
  return proposed as SectionName[];
}

export interface SpliceResult {
  resume: Resume;
  /** Original text for every rewritable leaf, keyed by leaf id, for guardrail comparison/revert. */
  originalTextById: Map<string, string>;
}

/**
 * Deep-clone `original` and splice the model's rewritten text leaves back in
 * by id. Every field the model was never shown (identity fields on
 * experience/projects/education/certifications, all ids/order/priority) is
 * carried over from `original` untouched.
 */
export function spliceOptimizedResume(
  original: Resume,
  response: OptimizeWritableAI,
  opts: OptimizeOptions,
): SpliceResult {
  const resume = deepClone(original);
  const originalTextById = new Map<string, string>();

  originalTextById.set(SUMMARY_LEAF_ID, original.summary.text);
  resume.summary.text = response.summary;

  const rewrittenBulletTextById = new Map(response.bullets.map((b) => [b.id, b.text]));
  for (const exp of resume.experience) {
    for (const bullet of exp.bullets) {
      originalTextById.set(bullet.id, bullet.text);
      const rewritten = rewrittenBulletTextById.get(bullet.id);
      if (rewritten !== undefined) bullet.text = rewritten;
    }
  }
  for (const proj of resume.projects) {
    for (const bullet of proj.bullets) {
      originalTextById.set(bullet.id, bullet.text);
      const rewritten = rewrittenBulletTextById.get(bullet.id);
      if (rewritten !== undefined) bullet.text = rewritten;
    }
  }

  resume.skills = reconcileSkillGroups(original.skills, response.skillGroups);
  resume.meta.sectionOrder = reconcileSectionOrder(original.meta.sectionOrder, response.sectionOrder);

  resume.meta.source = "ai_optimized";
  resume.meta.mode = opts.mode;
  if (opts.targetRole !== undefined) resume.meta.targetRole = opts.targetRole;

  return { resume, originalTextById };
}

export interface OptimizeGuardrailOutcome {
  resume: Resume;
  guardrail: { flagged: boolean; issues: string[] };
}

/**
 * Second line of defense: run `validateRewrittenText` over every rewritten
 * leaf (summary + all bullets) against the ORIGINAL resume's full text.
 * Flagged leaves are reverted to their original text so the returned resume
 * never contains an unverified claim, and every issue found is surfaced to
 * the caller via `guardrail.issues`.
 */
export function applyOptimizeGuardrail(
  original: Resume,
  splice: SpliceResult,
): OptimizeGuardrailOutcome {
  const resume = splice.resume;
  const originalWholeText = flattenResumeToText(original);
  const issues: string[] = [];

  const checkAndRevert = (label: string, id: string, getText: () => string, setText: (t: string) => void) => {
    const check = validateRewrittenText(originalWholeText, getText());
    if (!check.ok) {
      issues.push(...check.issues.map((issue) => `${label} (${id}): ${issue}`));
      const originalText = splice.originalTextById.get(id);
      if (originalText !== undefined) setText(originalText);
    }
  };

  checkAndRevert(
    "summary",
    SUMMARY_LEAF_ID,
    () => resume.summary.text,
    (t) => {
      resume.summary.text = t;
    },
  );

  for (const exp of resume.experience) {
    for (const bullet of exp.bullets) {
      checkAndRevert(
        "experience bullet",
        bullet.id,
        () => bullet.text,
        (t) => {
          bullet.text = t;
        },
      );
    }
  }
  for (const proj of resume.projects) {
    for (const bullet of proj.bullets) {
      checkAndRevert(
        "project bullet",
        bullet.id,
        () => bullet.text,
        (t) => {
          bullet.text = t;
        },
      );
    }
  }

  return { resume, guardrail: { flagged: issues.length > 0, issues } };
}
