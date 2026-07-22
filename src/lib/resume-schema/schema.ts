import { z } from "zod";

/**
 * The single source of truth for resume data. Every path that produces or
 * consumes a resume — upload parsing, the manual step-by-step builder, AI
 * optimization, and both the PDF and DOCX renderers — reads and writes this
 * shape. Keeping one schema means the one-page fit algorithm (which trims by
 * `priority`/`order`) and the "never fabricate" guardrails (which diff
 * against original field values) can rely on a single, validated structure.
 */

const id = () => z.string().min(1);

export const LinkSchema = z.object({
  label: z.string().min(1),
  url: z.string().url(),
});

export const ContactSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  location: z.string().optional(),
  links: z.array(LinkSchema).default([]),
});

export const BulletSchema = z.object({
  id: id(),
  text: z.string().min(1),
  /** 1 = never trim first, 5 = trim first. Set by the builder input order, re-weighted by AI optimization. */
  priority: z.number().int().min(1).max(5).default(3),
  order: z.number().int(),
});

export const ExperienceSchema = z.object({
  id: id(),
  company: z.string().min(1),
  role: z.string().min(1),
  location: z.string().optional(),
  startDate: z.string().min(1), // "YYYY-MM"
  endDate: z.string().nullable(), // null = current role
  current: z.boolean().default(false),
  bullets: z.array(BulletSchema).default([]),
  priority: z.number().int().min(1).max(5).default(2),
  order: z.number().int(),
});

export const ProjectSchema = z.object({
  id: id(),
  name: z.string().min(1),
  description: z.string().optional(),
  link: z.string().url().optional(),
  techStack: z.array(z.string()).default([]),
  bullets: z.array(BulletSchema).default([]),
  priority: z.number().int().min(1).max(5).default(4),
  order: z.number().int(),
});

export const EducationSchema = z.object({
  id: id(),
  institution: z.string().min(1),
  degree: z.string().min(1),
  field: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  gpa: z.string().optional(),
  /** Bonus lines (coursework, honors) — trimmed before institution/degree/dates. */
  highlights: z.array(z.string()).default([]),
  order: z.number().int(),
});

export const SkillGroupSchema = z.object({
  id: id(),
  label: z.string().min(1), // "Languages", "Frameworks", ...
  items: z.array(z.string()).min(1),
  order: z.number().int(),
});

export const CertificationSchema = z.object({
  id: id(),
  name: z.string().min(1),
  issuer: z.string().optional(),
  date: z.string().optional(),
  url: z.string().url().optional(),
  priority: z.number().int().min(1).max(5).default(4),
  order: z.number().int(),
});

export const SECTION_NAMES = [
  "summary",
  "experience",
  "projects",
  "skills",
  "education",
  "certifications",
] as const;

export const ResumeMetaSchema = z.object({
  schemaVersion: z.literal(1),
  mode: z.enum(["resume", "cv"]).default("resume"),
  targetRole: z.string().optional(),
  source: z.enum(["upload", "manual", "ai_optimized"]),
  sectionOrder: z.array(z.enum(SECTION_NAMES)).default([...SECTION_NAMES]),
});

export const ResumeSchema = z.object({
  meta: ResumeMetaSchema,
  contact: ContactSchema,
  summary: z.object({ text: z.string().default("") }),
  experience: z.array(ExperienceSchema).default([]),
  projects: z.array(ProjectSchema).default([]),
  education: z.array(EducationSchema).default([]),
  skills: z.array(SkillGroupSchema).default([]),
  certifications: z.array(CertificationSchema).default([]),
});

export type Resume = z.infer<typeof ResumeSchema>;
export type ResumeMeta = z.infer<typeof ResumeMetaSchema>;
export type Contact = z.infer<typeof ContactSchema>;
export type Bullet = z.infer<typeof BulletSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type SkillGroup = z.infer<typeof SkillGroupSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
export type SectionName = (typeof SECTION_NAMES)[number];
