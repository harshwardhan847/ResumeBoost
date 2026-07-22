import { z } from "zod/v3";

/**
 * Shape the LLM must return for `parseResume`. This deliberately mirrors the
 * *content* fields of `Resume` (see `src/lib/resume-schema/schema.ts`) but
 * omits everything the provider is responsible for assigning itself: `id`,
 * `order`, `priority`, and all `meta` fields. Keeping ids/order out of the
 * model's hands means we never have to trust (or validate) LLM-generated
 * identifiers.
 *
 * URL-shaped fields are plain strings here (not `z.string().url()`) because
 * raw resume text frequently contains loosely-formatted links (missing
 * protocol, trailing punctuation, etc). The provider normalizes/validates
 * these before constructing the final `Resume`.
 */

const parsedLinkSchema = z.object({
  label: z.string().min(1),
  url: z.string().min(1),
});

const parsedBulletSchema = z.string().min(1);

const parsedExperienceSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  location: z.string().optional(),
  startDate: z.string().min(1),
  endDate: z.string().nullable(),
  current: z.boolean(),
  bullets: z.array(parsedBulletSchema),
});

const parsedProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  link: z.string().optional(),
  techStack: z.array(z.string()),
  bullets: z.array(parsedBulletSchema),
});

const parsedEducationSchema = z.object({
  institution: z.string().min(1),
  degree: z.string().min(1),
  field: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  gpa: z.string().optional(),
  highlights: z.array(z.string()),
});

const parsedSkillGroupSchema = z.object({
  label: z.string().min(1),
  items: z.array(z.string().min(1)).min(1),
});

const parsedCertificationSchema = z.object({
  name: z.string().min(1),
  issuer: z.string().optional(),
  date: z.string().optional(),
  url: z.string().optional(),
});

export const ParsedResumeAISchema = z.object({
  contact: z.object({
    fullName: z.string().min(1),
    email: z.string().min(1),
    phone: z.string().optional(),
    location: z.string().optional(),
    links: z.array(parsedLinkSchema),
  }),
  summary: z.string(),
  experience: z.array(parsedExperienceSchema),
  projects: z.array(parsedProjectSchema),
  education: z.array(parsedEducationSchema),
  skills: z.array(parsedSkillGroupSchema),
  certifications: z.array(parsedCertificationSchema),
});

export type ParsedResumeAI = z.infer<typeof ParsedResumeAISchema>;
