import { z } from "zod/v3";

/** Shape the LLM must return for `generateCoverLetter`. */
export const CoverLetterAISchema = z.object({
  content: z.string().min(1),
});

export type CoverLetterAI = z.infer<typeof CoverLetterAISchema>;
