/**
 * Ordered list of steps in the manual builder wizard. Shared by the stepper
 * header and the `[step]` route so both agree on order, labels, and ids.
 */
export const BUILD_STEPS = [
  { id: "contact", label: "Contact", short: "Contact" },
  { id: "summary", label: "Summary", short: "Summary" },
  { id: "experience", label: "Experience", short: "Work" },
  { id: "projects", label: "Projects", short: "Projects" },
  { id: "education", label: "Education", short: "School" },
  { id: "skills", label: "Skills", short: "Skills" },
  { id: "certifications", label: "Certifications", short: "Certs" },
  { id: "review", label: "Review & analyze", short: "Review" },
] as const;

export type BuildStepId = (typeof BUILD_STEPS)[number]["id"];

export function isBuildStepId(value: string): value is BuildStepId {
  return BUILD_STEPS.some((step) => step.id === value);
}

export function stepIndex(id: BuildStepId): number {
  return BUILD_STEPS.findIndex((step) => step.id === id);
}

export function nextStepId(id: BuildStepId): BuildStepId | null {
  const i = stepIndex(id);
  return i >= 0 && i < BUILD_STEPS.length - 1 ? BUILD_STEPS[i + 1].id : null;
}

export function prevStepId(id: BuildStepId): BuildStepId | null {
  const i = stepIndex(id);
  return i > 0 ? BUILD_STEPS[i - 1].id : null;
}
