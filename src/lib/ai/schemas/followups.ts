import { z } from "zod/v3";

import { optionalText } from "./_shared";

/**
 * Shape the LLM must return for `generateFollowups`: a short list of specific
 * questions whose answers would add REAL, currently-missing information to the
 * resume (metrics, scope, tools, dates, outcomes) and thereby raise the score.
 *
 * `id` is assigned by the provider, never the model. `experienceId` — when the
 * question is about a specific role — must be one of the experience ids shown
 * to the model, so the user's answer can be attached to the right entry.
 */
export const FOLLOWUP_SECTIONS = [
  "experience",
  "projects",
  "skills",
  "summary",
  "education",
  "certifications",
  "general",
] as const;

export const FollowupsAISchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().min(1),
        section: z.enum(FOLLOWUP_SECTIONS),
        experienceId: optionalText,
      }),
    )
    .max(6),
});

export type FollowupsAI = z.infer<typeof FollowupsAISchema>;
