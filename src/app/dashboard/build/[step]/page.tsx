"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";

import { BrutalCard } from "@/components/ui/brutal-card";
import { Stepper } from "@/components/builder/stepper";
import {
  isBuildStepId,
  nextStepId,
  prevStepId,
  type BuildStepId,
} from "@/components/builder/steps-config";
import { ContactStep } from "@/components/builder/steps/contact-step";
import { SummaryStep } from "@/components/builder/steps/summary-step";
import { ExperienceStep } from "@/components/builder/steps/experience-step";
import { ProjectsStep } from "@/components/builder/steps/projects-step";
import { EducationStep } from "@/components/builder/steps/education-step";
import { SkillsStep } from "@/components/builder/steps/skills-step";
import { CertificationsStep } from "@/components/builder/steps/certifications-step";
import { ReviewStep } from "@/components/builder/steps/review-step";

export default function DashboardBuildStepPage() {
  const params = useParams<{ step: string }>();
  const router = useRouter();

  const rawStep = params?.step;
  const stepParam = Array.isArray(rawStep) ? rawStep[0] : rawStep;

  React.useEffect(() => {
    if (stepParam && !isBuildStepId(stepParam)) {
      router.replace("/dashboard/build/contact");
    }
  }, [stepParam, router]);

  if (!stepParam || !isBuildStepId(stepParam)) {
    return null;
  }

  const step: BuildStepId = stepParam;

  function goNext() {
    const next = nextStepId(step);
    router.push(`/dashboard/build/${next ?? "review"}`);
  }

  function goBack() {
    const prev = prevStepId(step);
    if (prev) router.push(`/dashboard/build/${prev}`);
  }

  return (
    <div className="mx-auto max-w-3xl py-4">
      <div className="mb-10 flex justify-center">
        <Stepper current={step} />
      </div>
      <BrutalCard className="p-6 sm:p-10">
        {step === "contact" && <ContactStep onNext={goNext} />}
        {step === "summary" && <SummaryStep onNext={goNext} onBack={goBack} />}
        {step === "experience" && <ExperienceStep onNext={goNext} onBack={goBack} />}
        {step === "projects" && <ProjectsStep onNext={goNext} onBack={goBack} />}
        {step === "education" && <EducationStep onNext={goNext} onBack={goBack} />}
        {step === "skills" && <SkillsStep onNext={goNext} onBack={goBack} />}
        {step === "certifications" && (
          <CertificationsStep onNext={goNext} onBack={goBack} />
        )}
        {step === "review" && <ReviewStep onBack={goBack} />}
      </BrutalCard>
    </div>
  );
}
