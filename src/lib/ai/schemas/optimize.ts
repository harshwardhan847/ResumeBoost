import { z } from "zod/v3";

/**
 * Shape the LLM must return for `optimizeResume`.
 *
 * This is intentionally NOT a `Resume`. The model is only ever shown, and
 * only ever allowed to return, the "writable leaves": the summary text, each
 * bullet's text (keyed by its original, provider-assigned id so we can
 * splice it back precisely), the flattened skill item strings regrouped
 * under (possibly new) labels, and a proposed section order. See
 * `src/lib/ai/optimize/splice.ts` for how the response is validated against
 * the original resume and spliced back in — that module, not this schema, is
 * where the "never fabricate" structural guarantee actually lives.
 */

export const OptimizeWritableAISchema = z.object({
  summary: z.string(),
  bullets: z.array(
    z.object({
      id: z.string().min(1),
      text: z.string().min(1),
    }),
  ),
  skillGroups: z.array(
    z.object({
      label: z.string().min(1),
      items: z.array(z.string()),
    }),
  ),
  sectionOrder: z.array(z.string()),
});

export type OptimizeWritableAI = z.infer<typeof OptimizeWritableAISchema>;
