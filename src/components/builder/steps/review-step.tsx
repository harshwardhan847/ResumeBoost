"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAction, useQuery } from "convex/react";
import { toast } from "sonner";
import {
  Check,
  Loader2,
  PencilLine,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import posthog from "posthog-js";

import { api } from "@convex/_generated/api";
import { ResumeSchema } from "@/lib/resume-schema/schema";
import { useBuilder } from "@/components/builder/builder-context";
import { StepShell } from "@/components/builder/step-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FreeQuotaBadge } from "@/components/analysis/free-quota-badge";
import type { BuildStepId } from "@/components/builder/steps-config";

function pathToStep(path: Array<string | number>): BuildStepId {
  const head = String(path[0] ?? "");
  if (head === "contact") return "contact";
  if (head === "summary") return "summary";
  if (head === "experience") return "experience";
  if (head === "projects") return "projects";
  if (head === "education") return "education";
  if (head === "skills") return "skills";
  if (head === "certifications") return "certifications";
  return "contact";
}

function ReviewSection({
  icon: Icon,
  title,
  stepId,
  isEmpty,
  emptyLabel,
  children,
}: {
  icon: LucideIcon;
  title: string;
  stepId: BuildStepId;
  isEmpty: boolean;
  emptyLabel: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border-2 border-foreground/15 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Icon className="size-4.5 text-muted-foreground" />
          <h3 className="text-sm font-bold tracking-wide uppercase">{title}</h3>
        </div>
        <Button variant="ghost" size="sm" render={<Link href={`/dashboard/build/${stepId}`} />}>
          <PencilLine data-icon="inline-start" />
          Edit
        </Button>
      </div>
      <div className="mt-3">
        {isEmpty ? (
          <p className="text-sm text-muted-foreground/80 italic">{emptyLabel}</p>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

export function ReviewStep({ onBack }: { onBack: () => void }) {
  const router = useRouter();
  const { resume } = useBuilder();
  const quota = useQuery(api.anonymous.getMyQuotaStatus, {});
  const startFromManual = useAction(api.actions.analyze.startFromManual);
  const [pending, setPending] = React.useState(false);

  // quota is null only if somehow not signed in (the builder is auth-gated).
  const outOfQuota = quota ? !quota.allowed : false;
  const missingContact = !resume.contact.fullName.trim() || !resume.contact.email.trim();

  async function handleFinish() {
    const parsed = ResumeSchema.safeParse(resume);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const step = pathToStep(issue.path as Array<string | number>);
      toast.error(issue.message || "Please fix a required field before analyzing.");
      router.push(`/dashboard/build/${step}`);
      return;
    }

    setPending(true);
    try {
      const { analysisId } = await startFromManual({
        resumeJson: parsed.data,
      });
      posthog.capture("manual_resume_analysis_started", {
        resume_mode: parsed.data.meta.mode,
        has_target_role: Boolean(parsed.data.meta.targetRole?.trim()),
        experience_count: parsed.data.experience.length,
        project_count: parsed.data.projects.length,
      });
      router.push(`/dashboard/analysis/${analysisId}`);
    } catch (err) {
      console.error(err);
      const message =
        err instanceof Error && err.message.includes("limit")
          ? "You've reached today's free analysis limit."
          : "Something went wrong analyzing your resume. Please try again.";
      toast.error(message);
      setPending(false);
    }
  }

  return (
    <div>
      <StepShell
        eyebrow="STEP 8 OF 8"
        icon={Check}
        title="Review everything before we score it"
        description="Double-check the details below. You can jump back to any step to fix something."
        onBack={onBack}
        hideContinue
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge variant="eyebrow">
            {resume.meta.mode === "cv" ? "CV MODE" : "1-PAGE RESUME MODE"}
          </Badge>
          <FreeQuotaBadge />
        </div>

        <div className="space-y-4">
          <ReviewSection
            icon={Check}
            title="Contact"
            stepId="contact"
            isEmpty={false}
            emptyLabel=""
          >
            <p className="font-semibold">{resume.contact.fullName || "—"}</p>
            <p className="text-sm text-muted-foreground">
              {[resume.contact.email, resume.contact.phone, resume.contact.location]
                .filter(Boolean)
                .join(" · ") || "No contact details yet"}
            </p>
            {resume.contact.links.length > 0 && (
              <ul className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                {resume.contact.links.map((l, i) => (
                  <li key={i}>
                    {l.label || l.url}
                  </li>
                ))}
              </ul>
            )}
            {missingContact && (
              <p className="mt-2 text-xs font-medium text-destructive">
                Full name and email are required.
              </p>
            )}
          </ReviewSection>

          <ReviewSection
            icon={Check}
            title="Summary"
            stepId="summary"
            isEmpty={!resume.summary.text.trim()}
            emptyLabel="No summary added."
          >
            <p className="text-sm">{resume.summary.text}</p>
          </ReviewSection>

          <ReviewSection
            icon={Check}
            title="Experience"
            stepId="experience"
            isEmpty={resume.experience.length === 0}
            emptyLabel="No work experience added."
          >
            <ul className="space-y-3">
              {resume.experience.map((exp) => (
                <li key={exp.id}>
                  <p className="font-semibold">
                    {exp.role} · {exp.company}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {exp.startDate || "?"} – {exp.current ? "Present" : exp.endDate || "?"}
                    {exp.location ? ` · ${exp.location}` : ""}
                  </p>
                  {exp.bullets.length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
                      {exp.bullets.map((b) => (
                        <li key={b.id}>{b.text}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </ReviewSection>

          <ReviewSection
            icon={Check}
            title="Projects"
            stepId="projects"
            isEmpty={resume.projects.length === 0}
            emptyLabel="No projects added."
          >
            <ul className="space-y-3">
              {resume.projects.map((p) => (
                <li key={p.id}>
                  <p className="font-semibold">{p.name}</p>
                  {p.techStack.length > 0 && (
                    <p className="text-xs text-muted-foreground">{p.techStack.join(", ")}</p>
                  )}
                  {p.bullets.length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
                      {p.bullets.map((b) => (
                        <li key={b.id}>{b.text}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </ReviewSection>

          <ReviewSection
            icon={Check}
            title="Education"
            stepId="education"
            isEmpty={resume.education.length === 0}
            emptyLabel="No education added."
          >
            <ul className="space-y-3">
              {resume.education.map((e) => (
                <li key={e.id}>
                  <p className="font-semibold">{e.degree} · {e.institution}</p>
                  <p className="text-xs text-muted-foreground">
                    {[e.field, [e.startDate, e.endDate].filter(Boolean).join(" – ")]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          </ReviewSection>

          <ReviewSection
            icon={Check}
            title="Skills"
            stepId="skills"
            isEmpty={resume.skills.length === 0}
            emptyLabel="No skills added."
          >
            <ul className="space-y-1">
              {resume.skills.map((s) => (
                <li key={s.id} className="text-sm">
                  <span className="font-semibold">{s.label}:</span> {s.items.join(", ")}
                </li>
              ))}
            </ul>
          </ReviewSection>

          <ReviewSection
            icon={Check}
            title="Certifications"
            stepId="certifications"
            isEmpty={resume.certifications.length === 0}
            emptyLabel="No certifications added."
          >
            <ul className="space-y-1">
              {resume.certifications.map((c) => (
                <li key={c.id} className="text-sm">
                  <span className="font-semibold">{c.name}</span>
                  {c.issuer ? ` · ${c.issuer}` : ""}
                  {c.date ? ` · ${c.date}` : ""}
                </li>
              ))}
            </ul>
          </ReviewSection>
        </div>

        {outOfQuota && (
          <p className="rounded-lg border border-foreground/15 bg-muted/40 p-3 text-sm text-muted-foreground">
            You&apos;ve used today&apos;s free analyses. Your draft is saved — come back
            tomorrow to analyze it for free.
          </p>
        )}

        <div className="flex justify-end">
          <Button
            type="button"
            variant="pill"
            size="xl"
            onClick={handleFinish}
            disabled={missingContact || pending || outOfQuota}
          >
            {pending ? (
              <>
                <Loader2 data-icon="inline-start" className="animate-spin" />
                Analyzing…
              </>
            ) : (
              <>
                <Sparkles data-icon="inline-start" />
                Analyze my resume
              </>
            )}
          </Button>
        </div>
      </StepShell>
    </div>
  );
}
