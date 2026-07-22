import type { Resume, Experience, Project, Bullet } from "@/lib/resume-schema/schema";

/**
 * One-page trimming strategy.
 *
 * `Resume.priority` fields follow "1 = keep longest, 5 = trim first". Since
 * projects/certifications carry no explicit date, "recency" for those is
 * approximated by their `order` field, following the same convention used
 * throughout the schema/builder: lower `order` = listed first = more recent.
 * Experience/education recency instead uses actual dates (startDate/endDate/
 * current), which is available and more reliable there.
 *
 * Each call to `pickLowestPriorityTrimmableItem` inspects the CURRENT resume
 * state and returns the single next item to remove, checking trim stages in
 * order (projects -> experience bullets -> certifications -> collapse
 * low-priority project bullets -> education highlights -> whole low-priority
 * experience entry) and returning the first trimmable candidate it finds.
 * The caller (`onePageFit.ts`) loops: pick -> applyTrim -> re-measure.
 */

export type TrimTarget =
  | { kind: "project"; id: string }
  | { kind: "projectBullet"; id: string }
  | { kind: "experienceBullet"; id: string }
  | { kind: "certification"; id: string }
  | { kind: "educationHighlight"; id: string }
  | { kind: "experience"; id: string };

/** Parses a "YYYY-MM" string into a comparable integer (higher = later). Invalid/missing -> -Infinity. */
function monthKey(value?: string | null): number {
  if (!value) return -Infinity;
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return -Infinity;
  return Number(match[1]) * 12 + Number(match[2]);
}

/** Higher score = more recent. Current/ongoing roles always rank as "now". */
function experienceRecencyScore(exp: Experience): number {
  if (exp.current || exp.endDate === null) return Infinity;
  const end = monthKey(exp.endDate);
  if (end !== -Infinity) return end;
  return monthKey(exp.startDate);
}

/** Ascending-priority (best first), then most-recent-first ranking. Used to find the top-N to KEEP. */
function rankBestFirst<T extends { priority: number; order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.order - b.order; // lower order assumed more recent
  });
}

/** Ascending-priority ranking for bullets (1 = keep, 5 = trim first), tie-broken by order. */
function rankBulletsBestFirst(bullets: Bullet[]): Bullet[] {
  return [...bullets].sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.order - b.order;
  });
}

/** Most-trimmable-experience-first: highest priority number (least important) first, oldest first on ties. */
function rankExperienceForTrimming(experience: Experience[]): Experience[] {
  return [...experience].sort((a, b) => {
    if (a.priority !== b.priority) return b.priority - a.priority;
    return experienceRecencyScore(a) - experienceRecencyScore(b); // oldest (lower score) first
  });
}

const MAX_KEPT_PROJECTS = 2;
const MAX_BULLETS_PER_ROLE = 3;
const MAX_CERTIFICATIONS = 3;
/** Projects at or above this priority number are eligible for bullet-collapsing in stage 4. */
const LOW_PRIORITY_THRESHOLD = 3;

/**
 * Finds the single next-lowest-priority trimmable item in the resume,
 * respecting the guardrails: contact/summary existence, and the two most
 * recent experience entries' existence, are never touched.
 *
 * Returns null once nothing further can be trimmed.
 */
export function pickLowestPriorityTrimmableItem(resume: Resume): TrimTarget | null {
  // Stage 1: projects beyond the top 2 (rank by priority asc, then recency).
  {
    const ranked = rankBestFirst(resume.projects);
    const candidates = ranked.slice(MAX_KEPT_PROJECTS);
    if (candidates.length > 0) {
      const worst = candidates[candidates.length - 1];
      return { kind: "project", id: worst.id };
    }
  }

  // Stage 2: bullets beyond top-3-per-role, starting with lowest-priority / oldest roles.
  {
    const rankedRoles = rankExperienceForTrimming(resume.experience);
    for (const role of rankedRoles) {
      if (role.bullets.length > MAX_BULLETS_PER_ROLE) {
        const rankedBullets = rankBulletsBestFirst(role.bullets);
        const worstBullet = rankedBullets[rankedBullets.length - 1];
        return { kind: "experienceBullet", id: worstBullet.id };
      }
    }
  }

  // Stage 3: certifications beyond top 3.
  {
    const ranked = rankBestFirst(resume.certifications);
    const candidates = ranked.slice(MAX_CERTIFICATIONS);
    if (candidates.length > 0) {
      const worst = candidates[candidates.length - 1];
      return { kind: "certification", id: worst.id };
    }
  }

  // Stage 4: collapse remaining low-priority projects down to 1 bullet each.
  {
    const lowPriorityWithExtraBullets = resume.projects
      .filter((p) => p.priority >= LOW_PRIORITY_THRESHOLD && p.bullets.length > 1)
      .sort((a, b) => (b.priority !== a.priority ? b.priority - a.priority : a.order - b.order));
    if (lowPriorityWithExtraBullets.length > 0) {
      const project = lowPriorityWithExtraBullets[0];
      const rankedBullets = rankBulletsBestFirst(project.bullets);
      const worstBullet = rankedBullets[rankedBullets.length - 1];
      return { kind: "projectBullet", id: worstBullet.id };
    }
  }

  // Stage 5: education highlights, oldest entry first (education has no priority field).
  {
    const withHighlights = resume.education
      .filter((e) => e.highlights.length > 0)
      .sort((a, b) => b.order - a.order); // higher order assumed older, per schema listing convention
    if (withHighlights.length > 0) {
      const edu = withHighlights[0];
      const index = edu.highlights.length - 1;
      return { kind: "educationHighlight", id: `${edu.id}#${index}` };
    }
  }

  // Stage 6: last resort — drop the oldest, lowest-priority experience entry,
  // but only if 3+ entries exist, and never one of the two most recent.
  {
    if (resume.experience.length >= 3) {
      const byRecencyDesc = [...resume.experience].sort(
        (a, b) => experienceRecencyScore(b) - experienceRecencyScore(a)
      );
      const protectedIds = new Set(byRecencyDesc.slice(0, 2).map((e) => e.id));
      const removable = resume.experience.filter((e) => !protectedIds.has(e.id));
      if (removable.length > 0) {
        const ranked = rankExperienceForTrimming(removable);
        const worst = ranked[0];
        return { kind: "experience", id: worst.id };
      }
    }
  }

  return null;
}

/** Returns a NEW resume with the targeted item removed/collapsed. */
export function applyTrim(resume: Resume, target: TrimTarget): Resume {
  switch (target.kind) {
    case "project":
      return {
        ...resume,
        projects: resume.projects.filter((p) => p.id !== target.id),
      };

    case "projectBullet":
      return {
        ...resume,
        projects: resume.projects.map((p) => {
          if (!p.bullets.some((b) => b.id === target.id)) return p;
          return { ...p, bullets: p.bullets.filter((b) => b.id !== target.id) };
        }),
      };

    case "experienceBullet":
      return {
        ...resume,
        experience: resume.experience.map((exp) => {
          if (!exp.bullets.some((b) => b.id === target.id)) return exp;
          return { ...exp, bullets: exp.bullets.filter((b) => b.id !== target.id) };
        }),
      };

    case "certification":
      return {
        ...resume,
        certifications: resume.certifications.filter((c) => c.id !== target.id),
      };

    case "educationHighlight": {
      const hashIndex = target.id.lastIndexOf("#");
      const eduId = target.id.slice(0, hashIndex);
      const index = Number(target.id.slice(hashIndex + 1));
      return {
        ...resume,
        education: resume.education.map((edu) => {
          if (edu.id !== eduId) return edu;
          return { ...edu, highlights: edu.highlights.filter((_, i) => i !== index) };
        }),
      };
    }

    case "experience":
      return {
        ...resume,
        experience: resume.experience.filter((e) => e.id !== target.id),
      };

    default: {
      const _exhaustive: never = target;
      return _exhaustive;
    }
  }
}
