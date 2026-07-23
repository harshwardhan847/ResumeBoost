import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";

const REASONS = [
  {
    number: "01",
    title: "You see where you stand before you pay",
    description:
      "Every free analysis scores your resume and shows you the biggest problems holding it back. Unlock the full fix list and an optimized, ATS-safe resume when you're ready.",
    highlighted: false,
  },
  {
    number: "02",
    title: "Built for every profession, not just tech",
    description:
      "Students, freshers, career switchers, freelancers — the scoring and rewriting logic isn't tuned to one industry's keywords or resume format.",
    highlighted: true,
  },
  {
    number: "03",
    title: "Minutes, not days",
    description:
      "Upload your resume and get scored in under a minute. Pay once and your optimized resume, cover letter, and LinkedIn content are ready shortly after.",
    highlighted: false,
  },
  {
    number: "04",
    title: "Truthful by construction",
    description:
      "Optimization can reorder, reword, and emphasize — it is hard-blocked from inventing experience, employers, skills, or achievements you didn't have.",
    highlighted: false,
  },
];

function WhySection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="eyebrow">WHY RESUMEBOOST</Badge>
        <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          Analysis that&apos;s{" "}
          <UnderlineHighlight>actually honest</UnderlineHighlight>
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          Most resume tools sell you a score and a paywall. ResumeBoost was
          built backwards from one question: would this actually get you more
          interviews?
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {REASONS.map((reason) => (
          <BrutalCard
            key={reason.number}
            highlighted={reason.highlighted}
            className="p-6 sm:p-7"
          >
            <p className="text-sm font-bold text-brand">{reason.number}</p>
            <h3 className="mt-3 text-xl font-bold tracking-tight">
              {reason.title}
            </h3>
            <p className="mt-2 text-muted-foreground">{reason.description}</p>
          </BrutalCard>
        ))}
      </div>
    </section>
  );
}

export { WhySection };
