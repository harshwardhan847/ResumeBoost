import { z } from "zod/v3";

import { optionalText } from "./_shared";

/**
 * Shape the LLM must return for `analyzeResume`. `id` on each suggestion is
 * assigned by the provider (fresh `crypto.randomUUID()`), never by the model.
 *
 * `sectionBreakdown` is modeled as a fixed-key object (not an open
 * `z.record`) because OpenAI Structured Outputs (strict mode) requires every
 * object to enumerate its exact properties with `additionalProperties:
 * false` — an open-ended record can't be expressed there. The fixed key set
 * matches the section names a resume can have (plus "contact", which isn't
 * a reorderable section but is still worth a critique).
 */

export const ANALYSIS_SECTION_KEYS = [
  "contact",
  "summary",
  "experience",
  "projects",
  "skills",
  "education",
  "certifications",
] as const;

const sectionScoreSchema = z.object({
  score: z.number().int().min(0).max(100),
  notes: z.array(z.string()),
});

const scoreSchema = z.number().int().min(0).max(100);

export const AnalysisAISchema = z.object({
  scores: z.object({
    interview: scoreSchema,
    ats: scoreSchema,
    keywordMatch: scoreSchema,
    formatting: scoreSchema,
    grammar: scoreSchema,
    readability: scoreSchema,
  }),
  sectionBreakdown: z.object({
    contact: sectionScoreSchema,
    summary: sectionScoreSchema,
    experience: sectionScoreSchema,
    projects: sectionScoreSchema,
    skills: sectionScoreSchema,
    education: sectionScoreSchema,
    certifications: sectionScoreSchema,
  }),
  suggestions: z.array(
    z.object({
      category: z.string().min(1),
      severity: z.enum(["low", "medium", "high"]),
      message: z.string().min(1),
      relatedSection: optionalText,
    }),
  ),
});

export type AnalysisAI = z.infer<typeof AnalysisAISchema>;
