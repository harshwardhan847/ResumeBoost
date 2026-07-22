import Link from "next/link";
import { FileUp, PencilLine } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { IconTile } from "@/components/ui/icon-tile";
import { Button } from "@/components/ui/button";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import { FreeQuotaBadge } from "@/components/analysis/free-quota-badge";

export default function AnalyzeChoicePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <Badge variant="eyebrow">FREE ANALYSIS</Badge>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Let&apos;s see your{" "}
          <UnderlineHighlight>real score.</UnderlineHighlight>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Upload a resume you already have, or build one from scratch. Either
          way you get the full analysis for free.
        </p>
        <div className="mt-6 flex justify-center">
          <FreeQuotaBadge />
        </div>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        <BrutalCard className="flex flex-col p-7">
          <IconTile icon={FileUp} />
          <h2 className="mt-4 text-xl font-bold tracking-tight">
            Upload a resume
          </h2>
          <p className="mt-2 flex-1 text-sm text-muted-foreground">
            Drop in a PDF or DOCX. We&apos;ll parse it, score it, and show you
            exactly what to fix — free with your account.
          </p>
          <Button variant="pill" className="mt-6" render={<Link href="/analyze/upload" />}>
            Upload &amp; analyze
          </Button>
        </BrutalCard>

        <BrutalCard className="flex flex-col p-7">
          <IconTile icon={PencilLine} />
          <h2 className="mt-4 text-xl font-bold tracking-tight">
            Build from scratch
          </h2>
          <p className="mt-2 flex-1 text-sm text-muted-foreground">
            No resume yet? Enter your details step by step and we&apos;ll
            score the result — then you can optimize and download it.
          </p>
          <Button variant="pill-outline" className="mt-6" render={<Link href="/build" />}>
            Start building
          </Button>
        </BrutalCard>
      </div>
    </div>
  );
}
