import { BrutalCard } from "@/components/ui/brutal-card";
import { ScoreBar } from "@/components/analysis/score-ring";
import type { SectionBreakdown } from "@/lib/analysis-types";

const SECTION_LABELS: Record<string, string> = {
  contact: "Contact information",
  summary: "Summary",
  experience: "Experience",
  projects: "Projects",
  skills: "Skills",
  education: "Education",
  certifications: "Certifications",
};

export function SectionBreakdownList({
  breakdown,
}: {
  breakdown: SectionBreakdown;
}) {
  const entries = Object.entries(breakdown);
  if (entries.length === 0) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {entries.map(([key, value]) => (
        <BrutalCard key={key} className="p-5">
          <ScoreBar
            score={value.score}
            label={SECTION_LABELS[key] ?? key}
          />
          {value.notes.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {value.notes.map((note, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-sm text-muted-foreground"
                >
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground" />
                  {note}
                </li>
              ))}
            </ul>
          )}
        </BrutalCard>
      ))}
    </div>
  );
}
