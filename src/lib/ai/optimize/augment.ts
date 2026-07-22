import type { Bullet, Resume } from "@/lib/resume-schema/schema";
import type { FollowupQuestion } from "@/lib/ai/types";

export interface FollowupAnswer {
  id: string;
  answer: string;
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function newBullet(text: string, order: number): Bullet {
  return {
    id: crypto.randomUUID(),
    text: text.trim(),
    // priority 1 = never trimmed first by the one-page fit, so the freshly
    // supplied real detail survives.
    priority: 1,
    order,
  };
}

/**
 * Folds the user's answers to the AI follow-up questions into the resume as
 * NEW content, BEFORE the paid optimization runs.
 *
 * This does not violate the "never fabricate" guarantee: every added line is
 * text the candidate typed about their own experience. Because the enriched
 * resume becomes the `original` the optimizer rewrites and the guardrail
 * diffs against (see optimize/splice.ts), the optimizer is then free to
 * polish these lines, and the guardrail won't flag the user's own facts.
 *
 * Placement:
 *  - "skills" answers → items appended under a new "Additional Skills" group.
 *  - everything else → a new bullet on the referenced experience (by
 *    `experienceId`), else the first project (for "projects"), else the most
 *    recent experience, else the first project, else appended to the summary.
 */
export function augmentResumeWithAnswers(
  resume: Resume,
  followups: FollowupQuestion[],
  answers: FollowupAnswer[],
): Resume {
  if (answers.length === 0) return resume;

  const next = deepClone(resume);
  const byId = new Map(followups.map((f) => [f.id, f]));
  const extraSkillItems: string[] = [];
  const summaryAdditions: string[] = [];

  for (const { id, answer } of answers) {
    const text = answer.trim();
    if (!text) continue;
    const q = byId.get(id);
    const section = q?.section ?? "general";

    if (section === "skills") {
      for (const item of text.split(/[,\n]/)) {
        const trimmed = item.trim();
        if (trimmed) extraSkillItems.push(trimmed);
      }
      continue;
    }

    const targetExp =
      (q?.experienceId
        ? next.experience.find((e) => e.id === q.experienceId)
        : undefined) ??
      (section === "projects" && next.projects.length > 0
        ? undefined
        : next.experience[0]);

    if (targetExp) {
      targetExp.bullets.push(newBullet(text, targetExp.bullets.length));
    } else if (next.projects.length > 0) {
      const proj = next.projects[0];
      proj.bullets.push(newBullet(text, proj.bullets.length));
    } else if (next.experience.length > 0) {
      const exp = next.experience[0];
      exp.bullets.push(newBullet(text, exp.bullets.length));
    } else {
      summaryAdditions.push(text);
    }
  }

  if (extraSkillItems.length > 0) {
    const unique = Array.from(new Set(extraSkillItems));
    next.skills.push({
      id: crypto.randomUUID(),
      label: "Additional Skills",
      items: unique,
      order: next.skills.length,
    });
  }

  if (summaryAdditions.length > 0) {
    next.summary.text = [next.summary.text, ...summaryAdditions]
      .filter(Boolean)
      .join(" ");
  }

  return next;
}
