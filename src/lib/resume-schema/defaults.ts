import { SECTION_NAMES, type Resume } from "./schema";

export function newId(): string {
  return crypto.randomUUID();
}

export function emptyResume(
  source: Resume["meta"]["source"] = "manual",
  mode: Resume["meta"]["mode"] = "resume"
): Resume {
  return {
    meta: {
      schemaVersion: 1,
      mode,
      source,
      sectionOrder: [...SECTION_NAMES],
    },
    contact: {
      fullName: "",
      email: "",
      links: [],
    },
    summary: { text: "" },
    experience: [],
    projects: [],
    education: [],
    skills: [],
    certifications: [],
  };
}
