"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileText, Layers, RotateCcw } from "lucide-react";
import posthog from "posthog-js";

import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { IconTile } from "@/components/ui/icon-tile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { cn } from "@/lib/utils";
import { useBuilder } from "@/components/builder/builder-context";
import type { Resume } from "@/lib/resume-schema/schema";

const MODE_OPTIONS: Array<{
  id: Resume["meta"]["mode"];
  icon: typeof FileText;
  title: string;
  description: string;
}> = [
  {
    id: "resume",
    icon: FileText,
    title: "Resume",
    description:
      "A tightly-edited, one-page document. We'll auto-fit your content and trim lower-priority bullets to make it fit — best for most applications.",
  },
  {
    id: "cv",
    icon: Layers,
    title: "CV",
    description:
      "A fuller academic or research record that can run longer than one page — publications, talks, and a longer project history all fit.",
  },
];

function hasExistingDraft(resume: Resume): boolean {
  return Boolean(
    resume.contact.fullName ||
      resume.contact.email ||
      resume.summary.text ||
      resume.experience.length ||
      resume.projects.length ||
      resume.education.length ||
      resume.skills.length ||
      resume.certifications.length
  );
}

export default function DashboardBuildIntroPage() {
  const router = useRouter();
  const { resume, hydrated, setMode, setTargetRole, reset } = useBuilder();
  const [mode, setLocalMode] = React.useState<Resume["meta"]["mode"]>(resume.meta.mode);
  const [targetRole, setLocalTargetRole] = React.useState(resume.meta.targetRole ?? "");

  // Once the saved draft loads, reflect its mode/role in the local controls.
  // Runs only on the hydrated:false -> true transition (mount), not on every
  // resume change, so the user's in-progress picks here aren't clobbered.
  React.useEffect(() => {
    if (hydrated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the loaded draft on mount
      setLocalMode(resume.meta.mode);
      setLocalTargetRole(resume.meta.targetRole ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const draftInProgress = hydrated && hasExistingDraft(resume);

  function handleStart() {
    const trimmedTargetRole = targetRole.trim();
    setMode(mode);
    setTargetRole(trimmedTargetRole);
    posthog.capture("resume_builder_started", {
      resume_mode: mode,
      has_target_role: Boolean(trimmedTargetRole),
      resumed_draft: draftInProgress,
    });
    router.push("/dashboard/build/contact");
  }

  function handleReset() {
    reset(mode);
    setLocalTargetRole("");
    posthog.capture("resume_builder_reset", { resume_mode: mode });
  }

  return (
    <div className="mx-auto max-w-4xl py-4">
      <div className="text-center">
        <Badge variant="eyebrow">RESUME BUILDER</Badge>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Build your resume,{" "}
          <UnderlineHighlight>step by step.</UnderlineHighlight>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          No resume to upload? Answer a short series of questions and we&apos;ll
          turn it into a scored, ATS-ready resume — free to analyze, then
          optimize and download for ₹20.
        </p>
      </div>

      {draftInProgress && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-foreground/15 bg-card px-4 py-3">
          <p className="text-sm text-muted-foreground">
            Picking up a saved draft — {resume.contact.fullName || "your details"} are
            still here.
          </p>
          <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw data-icon="inline-start" />
            Start over
          </Button>
        </div>
      )}

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {MODE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = mode === option.id;
          return (
            <BrutalCard
              key={option.id}
              highlighted={selected}
              className={cn(
                "flex flex-col p-0 transition-transform",
                selected && "-translate-y-0.5"
              )}
            >
              <button
                type="button"
                onClick={() => setLocalMode(option.id)}
                className="flex h-full flex-col rounded-2xl p-7 text-left"
                aria-pressed={selected}
              >
                <div className="flex items-center justify-between">
                  <IconTile icon={Icon} />
                  {selected && <Badge variant="brand">SELECTED</Badge>}
                </div>
                <h2 className="mt-4 text-xl font-bold tracking-tight">{option.title}</h2>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">
                  {option.description}
                </p>
              </button>
            </BrutalCard>
          );
        })}
      </div>

      <BrutalCard className="mt-8 p-7">
        <Label htmlFor="target-role">Target role (optional)</Label>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell us the job you&apos;re aiming for so keyword suggestions can be
          more specific.
        </p>
        <Input
          id="target-role"
          className="mt-3"
          placeholder="e.g. Senior Frontend Engineer"
          value={targetRole}
          onChange={(e) => setLocalTargetRole(e.target.value)}
        />
      </BrutalCard>

      <div className="mt-10 flex justify-center">
        <Button type="button" variant="pill" size="xl" onClick={handleStart}>
          Start building
        </Button>
      </div>
    </div>
  );
}
