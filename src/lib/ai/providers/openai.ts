import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { ZodError, type ZodType, type ZodTypeDef } from "zod/v3";

import { ResumeSchema, type Resume } from "@/lib/resume-schema/schema";
import type {
  AIProvider,
  AIProviderMeta,
  AnalysisResult,
  AnalyzeOptions,
  CoverLetterResult,
  FollowupResult,
  LinkedInResult,
  OptimizeOptions,
  OptimizedResumeResult,
} from "@/lib/ai/types";

import { AnalysisAISchema, type AnalysisAI } from "@/lib/ai/schemas/analysis";
import { ParsedResumeAISchema, type ParsedResumeAI } from "@/lib/ai/schemas/parse";
import { OptimizeWritableAISchema } from "@/lib/ai/schemas/optimize";
import { CoverLetterAISchema } from "@/lib/ai/schemas/coverLetter";
import { LinkedInAISchema } from "@/lib/ai/schemas/linkedin";
import { FollowupsAISchema } from "@/lib/ai/schemas/followups";
import { toOpenAIJsonSchema } from "@/lib/ai/schemas/jsonSchema";

import { buildAnalyzeResumePrompt } from "@/lib/ai/prompts/analysis";
import { buildFollowupsPrompt } from "@/lib/ai/prompts/followups";
import { buildParseResumePrompt } from "@/lib/ai/prompts/parse";
import { buildOptimizeResumePrompt } from "@/lib/ai/prompts/optimize";
import { buildCoverLetterPrompt } from "@/lib/ai/prompts/coverLetter";
import { buildLinkedInPrompt } from "@/lib/ai/prompts/linkedin";

import {
  applyOptimizeGuardrail,
  buildRewritablePayload,
  spliceOptimizedResume,
} from "@/lib/ai/optimize/splice";

const PROMPT_VERSION = "v2";

/** Best-effort normalization so loosely-formatted LLM output can satisfy `z.string().url()`. */
function normalizeUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  // Bare domains/handles like "linkedin.com/in/x" or "github.com/x" are common
  // in raw resume text; assume https.
  return `https://${trimmed}`;
}

function isValidUrl(url: string): boolean {
  try {
    // eslint-disable-next-line no-new
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export class OpenAIProvider implements AIProvider {
  private readonly client: OpenAI;
  private readonly model: string;
  readonly meta: AIProviderMeta;

  constructor() {
    this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    this.model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
    this.meta = { provider: "openai", model: this.model, promptVersion: PROMPT_VERSION };
  }

  /**
   * Run a single structured-output chat completion and validate it against
   * `zodSchema`. On a validation failure, retries exactly once with the
   * validation errors appended as an additional user message describing what
   * to fix; if the retry also fails validation, throws.
   */
  private async runStructured<T>(
    schemaName: string,
    // Decouple the schema's INPUT type from its output `T`: schemas that use a
    // `.transform()` (e.g. `optionalText`, which maps null → undefined) have an
    // input type that differs from their parsed output, and a bare
    // `ZodType<T>` would collapse the two and bind `T` to the input shape.
    zodSchema: ZodType<T, ZodTypeDef, unknown>,
    system: string,
    user: string,
  ): Promise<T> {
    const jsonSchema = toOpenAIJsonSchema(zodSchema);

    const messages: ChatCompletionMessageParam[] = [
      { role: "system", content: system },
      { role: "user", content: user },
    ];

    const requestOnce = async (): Promise<T> => {
      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages,
        response_format: {
          type: "json_schema",
          json_schema: { name: schemaName, strict: true, schema: jsonSchema },
        },
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error(`OpenAI returned no content for "${schemaName}".`);
      }

      const parsedJson = JSON.parse(content);
      return zodSchema.parse(parsedJson);
    };

    try {
      return await requestOnce();
    } catch (error) {
      if (!(error instanceof ZodError)) throw error;

      // Retry once, telling the model exactly what was invalid.
      messages.push({
        role: "assistant",
        content: JSON.stringify({ note: "previous response failed validation" }),
      });
      messages.push({
        role: "user",
        content: `Your previous response failed schema validation with these errors:\n${JSON.stringify(
          error.issues,
          null,
          2,
        )}\nPlease return a corrected response that strictly matches the required schema.`,
      });

      return requestOnce();
    }
  }

  async parseResume(rawText: string): Promise<Resume> {
    const { system, user } = buildParseResumePrompt(rawText);
    const ai: ParsedResumeAI = await this.runStructured(
      "parsed_resume",
      ParsedResumeAISchema,
      system,
      user,
    );

    let bulletOrder = 0;
    const toBullets = (texts: string[]) =>
      texts.map((text) => ({
        id: crypto.randomUUID(),
        text,
        priority: 3,
        order: bulletOrder++,
      }));

    const links = ai.contact.links
      .map((l) => ({ label: l.label, url: normalizeUrl(l.url) }))
      .filter((l): l is { label: string; url: string } => !!l.url && isValidUrl(l.url));

    const resume: Resume = {
      meta: {
        schemaVersion: 1,
        mode: "resume",
        source: "upload",
        sectionOrder: ["summary", "experience", "projects", "skills", "education", "certifications"],
      },
      contact: {
        fullName: ai.contact.fullName,
        email: ai.contact.email,
        phone: ai.contact.phone,
        location: ai.contact.location,
        links,
      },
      summary: { text: ai.summary },
      experience: ai.experience.map((exp, index) => {
        bulletOrder = 0;
        return {
          id: crypto.randomUUID(),
          company: exp.company,
          role: exp.role,
          location: exp.location,
          startDate: exp.startDate,
          endDate: exp.endDate,
          current: exp.current,
          bullets: toBullets(exp.bullets),
          priority: 2,
          order: index,
        };
      }),
      projects: ai.projects.map((proj, index) => {
        bulletOrder = 0;
        const link = normalizeUrl(proj.link);
        return {
          id: crypto.randomUUID(),
          name: proj.name,
          description: proj.description,
          link: link && isValidUrl(link) ? link : undefined,
          techStack: proj.techStack,
          bullets: toBullets(proj.bullets),
          priority: 4,
          order: index,
        };
      }),
      education: ai.education.map((edu, index) => ({
        id: crypto.randomUUID(),
        institution: edu.institution,
        degree: edu.degree,
        field: edu.field,
        startDate: edu.startDate,
        endDate: edu.endDate,
        gpa: edu.gpa,
        highlights: edu.highlights,
        order: index,
      })),
      skills: ai.skills.map((group, index) => ({
        id: crypto.randomUUID(),
        label: group.label,
        items: group.items,
        order: index,
      })),
      certifications: ai.certifications.map((cert, index) => {
        const url = normalizeUrl(cert.url);
        return {
          id: crypto.randomUUID(),
          name: cert.name,
          issuer: cert.issuer,
          date: cert.date,
          url: url && isValidUrl(url) ? url : undefined,
          priority: 4,
          order: index,
        };
      }),
    };

    return ResumeSchema.parse(resume);
  }

  async analyzeResume(resume: Resume, opts: AnalyzeOptions = {}): Promise<AnalysisResult> {
    const { system, user } = buildAnalyzeResumePrompt(resume, opts);
    const ai: AnalysisAI = await this.runStructured("resume_analysis", AnalysisAISchema, system, user);

    return {
      scores: ai.scores,
      sectionBreakdown: ai.sectionBreakdown,
      suggestions: ai.suggestions.map((s) => ({
        id: crypto.randomUUID(),
        category: s.category,
        severity: s.severity,
        message: s.message,
        relatedSection: s.relatedSection,
      })),
    };
  }

  async generateFollowups(
    resume: Resume,
    analysis: AnalysisResult,
    opts: AnalyzeOptions = {},
  ): Promise<FollowupResult> {
    const { system, user } = buildFollowupsPrompt(resume, analysis, opts);
    const ai = await this.runStructured(
      "resume_followups",
      FollowupsAISchema,
      system,
      user,
    );

    // Only accept experienceId references that actually exist on the resume.
    const validExperienceIds = new Set(resume.experience.map((e) => e.id));

    return {
      questions: ai.questions.map((q) => ({
        id: crypto.randomUUID(),
        question: q.question,
        section: q.section,
        experienceId:
          q.experienceId && validExperienceIds.has(q.experienceId)
            ? q.experienceId
            : undefined,
      })),
    };
  }

  async optimizeResume(resume: Resume, opts: OptimizeOptions): Promise<OptimizedResumeResult> {
    const payload = buildRewritablePayload(resume);
    const { system, user } = buildOptimizeResumePrompt(payload, opts);

    const response = await this.runStructured(
      "optimize_writable_fields",
      OptimizeWritableAISchema,
      system,
      user,
    );

    const splice = spliceOptimizedResume(resume, response, opts);
    return applyOptimizeGuardrail(resume, splice);
  }

  async generateCoverLetter(
    resume: Resume,
    opts: { jobRole: string; jobDescription?: string },
  ): Promise<CoverLetterResult> {
    const { system, user } = buildCoverLetterPrompt(resume, opts);
    const ai = await this.runStructured("cover_letter", CoverLetterAISchema, system, user);
    return { content: ai.content };
  }

  async generateLinkedIn(resume: Resume): Promise<LinkedInResult> {
    const { system, user } = buildLinkedInPrompt(resume);
    const ai = await this.runStructured("linkedin_profile", LinkedInAISchema, system, user);

    const realSkills = new Set(
      resume.skills.flatMap((g) => g.items).map((s) => s.trim().toLowerCase()),
    );
    const skills = ai.skills.filter((s) => realSkills.has(s.trim().toLowerCase()));

    return {
      headline: ai.headline,
      about: ai.about,
      skills,
      summary: ai.summary,
    };
  }
}
