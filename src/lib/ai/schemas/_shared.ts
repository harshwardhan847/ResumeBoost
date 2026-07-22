import { z } from "zod/v3";

/**
 * An optional free-text field as returned by OpenAI Structured Outputs.
 *
 * In strict mode every property must be listed in `required`, so the JSON
 * schema converter (see `jsonSchema.ts`, `"openAi"` target) turns every
 * `.optional()` field into a REQUIRED, NULLABLE one. The model therefore
 * sends `null` (not an omitted key) for anything it has no value for. A plain
 * `z.string().optional()` rejects that `null` and the whole parse throws —
 * which previously killed resume analysis for any resume with a blank field
 * (missing location, GPA, graduation date, …).
 *
 * This helper accepts `string | null | undefined` (and empty strings) and
 * normalizes them all to `undefined`, so the downstream domain `ResumeSchema`
 * (which uses `.optional()`) validates cleanly. Use it for every optional
 * string in an AI response schema; keep `z.string().nullable()` for fields
 * whose `null` is meaningful (e.g. an ongoing role's `endDate`).
 */
export const optionalText = z
  .string()
  .nullish()
  .transform((v) => (v == null || v.trim() === "" ? undefined : v));
