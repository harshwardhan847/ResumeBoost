import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";

const STAGES = [
  {
    step: "01",
    title: "Analyze",
    status: "automatic" as const,
    description:
      "Upload a PDF/DOCX or build from scratch. The AI scores it against ATS parsing, keyword coverage, formatting, grammar, and readability — in under a minute.",
  },
  {
    step: "02",
    title: "Review your report",
    status: "manual" as const,
    description:
      "See every score and suggestion free with your account. Decide whether it's worth paying to fix.",
  },
  {
    step: "03",
    title: "Optimize",
    status: "automatic" as const,
    description:
      "After checkout, the AI rewrites bullets and summaries, improves keyword coverage, and drafts your cover letter and LinkedIn content — never inventing facts.",
  },
  {
    step: "04",
    title: "Fit & render",
    status: "automatic" as const,
    description:
      "Your resume is auto-fit to exactly one page (a CV can run longer), then rendered to an ATS-safe PDF and DOCX.",
  },
  {
    step: "05",
    title: "Download",
    status: "manual" as const,
    description:
      "Sign in once, download your files, and re-download them anytime from your dashboard.",
  },
];

function HowItWorksTimeline() {
  return (
    <section id="how-it-works" className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="eyebrow">HOW IT WORKS</Badge>
        <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          Five stages.{" "}
          <UnderlineHighlight>Two are yours.</UnderlineHighlight>
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          The AI handles the grind; you decide whether it was worth it and
          when to download.
        </p>
      </div>

      <ol className="relative mt-14 space-y-10 border-l-2 border-foreground/15 pl-8 sm:pl-10">
        {STAGES.map((stage) => (
          <li key={stage.step} className="relative">
            <span
              className={cn(
                "absolute top-0 -left-[calc(2rem+1px)] flex size-9 -translate-x-1/2 items-center justify-center rounded-xl border-2 border-foreground text-sm font-bold sm:-left-[calc(2.5rem+1px)]",
                stage.status === "manual"
                  ? "bg-brand text-brand-foreground"
                  : "bg-card text-foreground"
              )}
            >
              {stage.step}
            </span>
            <div className="ml-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-bold tracking-tight">
                  {stage.title}
                </h3>
                <Badge variant={stage.status === "manual" ? "brand" : "secondary"}>
                  {stage.status === "manual" ? "YOUR CALL" : "AUTOMATIC"}
                </Badge>
              </div>
              <p className="mt-2 text-muted-foreground">{stage.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export { HowItWorksTimeline };
