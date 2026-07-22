import { z } from "zod/v3";

/**
 * Shape the LLM must return for `generateLinkedIn`. `skills` is filtered down
 * to a subset of the resume's real skills by the provider after validation
 * (see `OpenAIProvider.generateLinkedIn`) — the model may suggest skills
 * outside that set, but only real ones survive into the final result.
 */
export const LinkedInAISchema = z.object({
  headline: z.string().min(1),
  about: z.string().min(1),
  skills: z.array(z.string()),
  summary: z.string().min(1),
});

export type LinkedInAI = z.infer<typeof LinkedInAISchema>;
