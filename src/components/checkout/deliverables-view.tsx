"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import {
  ArrowRight,
  Download,
  FileText,
  Loader2,
  IdCard as LinkedinIcon,
  Mail,
  TriangleAlert,
} from "lucide-react";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { GenerateStep } from "@/components/checkout/generate-step";

const ASSET_LABELS: Record<string, { label: string; icon: typeof FileText }> = {
  resume_pdf: { label: "Resume (PDF)", icon: FileText },
  resume_docx: { label: "Resume (DOCX)", icon: FileText },
  cover_letter_pdf: { label: "Cover letter (PDF)", icon: Mail },
  cover_letter_docx: { label: "Cover letter (DOCX)", icon: Mail },
};

export function DeliverablesView({ orderId }: { orderId: string }) {
  const order = useQuery(api.orders.getOrder, {
    id: orderId as Id<"orders">,
  });
  const deliverables = useQuery(api.generatedContent.getOrderDeliverables, {
    orderId: orderId as Id<"orders">,
  });
  // The analysis carries the AI follow-up questions the user answers right
  // after payment. Only queried once we know the order's analysisId.
  const analysis = useQuery(
    api.analyses.getAnalysis,
    order?.analysisId ? { id: order.analysisId } : "skip"
  );

  // Track how long we've been waiting for payment confirmation, so we can show
  // a manual-recovery panel instead of an endless spinner if the webhook lags.
  const [waitedTooLong, setWaitedTooLong] = useState(false);
  const paymentPending = !order || order.status !== "paid";
  useEffect(() => {
    // Only arms while payment is pending; once confirmed the component moves
    // to the generating/ready branch and this panel is never shown again, so
    // there's no need to reset the flag synchronously here.
    if (!paymentPending) return;
    const t = setTimeout(() => setWaitedTooLong(true), 20_000);
    return () => clearTimeout(t);
  }, [paymentPending]);

  if (order === undefined) {
    return <Status icon="spin" title="Loading your order…" />;
  }

  if (order === null || order.status !== "paid") {
    if (waitedTooLong) {
      return (
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <TriangleAlert className="mx-auto size-9 text-brand" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight">
            Taking longer than usual
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            If your payment went through, it can take a moment to confirm. Try
            refreshing — your files will appear here automatically. If you were
            charged and nothing shows up, contact support with your order id.
          </p>
          <div className="mt-6 flex flex-col items-center gap-2">
            <Button variant="pill" onClick={() => window.location.reload()}>
              Refresh
            </Button>
            <Button
              variant="pill-outline"
              size="sm"
              render={<Link href="/dashboard/downloads" />}
            >
              Go to downloads
            </Button>
          </div>
        </div>
      );
    }
    return (
      <Status
        icon="spin"
        title="Confirming your payment…"
        subtitle="This updates on its own — no need to refresh."
      />
    );
  }

  const assets = deliverables?.assets ?? [];
  const ready = deliverables?.filesReady ?? false;

  // Paid, but generation hasn't been kicked off yet → collect the follow-up
  // answers, then generate once. (Wait for the analysis query so we don't flash
  // the step without its questions.)
  if (!order.generationStartedAt) {
    if (order.analysisId && analysis === undefined) {
      return <Status icon="spin" title="Loading…" />;
    }
    return (
      <GenerateStep
        orderId={orderId}
        analysisId={order.analysisId ?? null}
        followups={analysis?.followups ?? []}
        initialAnswers={analysis?.followupAnswers ?? []}
      />
    );
  }

  if (!ready) {
    return (
      <Status
        icon="spin"
        title="Generating your files…"
        subtitle="Optimizing your resume, fitting it to one page, and rendering everything your plan includes. This takes a moment and updates automatically."
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <Badge variant="success">PAID</Badge>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Your files are ready
        </h1>
        <p className="mt-3 text-muted-foreground">
          Download them below — you can always get them again from your dashboard.
        </p>
      </div>

      {typeof deliverables?.afterScore === "number" && (
        <ScoreJump
          before={deliverables.beforeScore}
          after={deliverables.afterScore}
        />
      )}

      <div className="mt-10 space-y-3">
        {assets.map((asset) => {
          const meta = ASSET_LABELS[asset.kind] ?? {
            label: asset.kind,
            icon: FileText,
          };
          const Icon = meta.icon;
          return (
            <BrutalCard
              key={asset._id}
              className="flex items-center justify-between p-4"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg border-2 border-foreground bg-brand">
                  <Icon className="size-4 text-brand-foreground" />
                </span>
                <span className="text-sm font-semibold">{meta.label}</span>
              </span>
              {asset.url && (
                <Button
                  variant="pill-outline"
                  size="sm"
                  render={<a href={asset.url} download />}
                >
                  <Download className="size-4" />
                  Download
                </Button>
              )}
            </BrutalCard>
          );
        })}
      </div>

      {deliverables?.coverLetter && (
        <TextBlock
          icon={Mail}
          title="Cover letter"
          body={deliverables.coverLetter.content}
        />
      )}

      {deliverables?.linkedin && (
        <div className="mt-8">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <LinkedinIcon className="size-5 text-brand" /> LinkedIn content
          </h2>
          <div className="mt-3 space-y-3">
            <LinkedinField label="Headline" value={deliverables.linkedin.headline} />
            <LinkedinField label="About" value={deliverables.linkedin.about} />
            <LinkedinField
              label="Skills"
              value={deliverables.linkedin.skills.join(", ")}
            />
            <LinkedinField label="Summary" value={deliverables.linkedin.summary} />
          </div>
        </div>
      )}

      <div className="mt-10 text-center">
        <Button variant="pill-outline" render={<Link href="/dashboard" />}>
          Go to dashboard
        </Button>
      </div>
    </div>
  );
}

function ScoreJump({ before, after }: { before?: number; after: number }) {
  return (
    <BrutalCard highlighted className="mt-8 p-6">
      <p className="text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Interview score
      </p>
      <div className="mt-3 flex items-center justify-center gap-5">
        {typeof before === "number" && (
          <>
            <div className="text-center">
              <div className="text-3xl font-bold text-[#e5573f]">{before}</div>
              <div className="text-xs text-muted-foreground">Before</div>
            </div>
            <ArrowRight className="size-6 text-muted-foreground" />
          </>
        )}
        <div className="text-center">
          <div className="text-4xl font-bold text-brand">{after}</div>
          <div className="text-xs text-muted-foreground">After</div>
        </div>
      </div>
    </BrutalCard>
  );
}

function TextBlock({
  icon: Icon,
  title,
  body,
}: {
  icon: typeof Mail;
  title: string;
  body: string;
}) {
  return (
    <div className="mt-8">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Icon className="size-5 text-brand" /> {title}
      </h2>
      <BrutalCard className="mt-3 p-5">
        <p className="text-sm whitespace-pre-wrap text-foreground/90">{body}</p>
      </BrutalCard>
    </div>
  );
}

function LinkedinField({ label, value }: { label: string; value: string }) {
  return (
    <BrutalCard className="p-4">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm whitespace-pre-wrap">{value}</p>
    </BrutalCard>
  );
}

function Status({
  icon,
  title,
  subtitle,
}: {
  icon: "spin";
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-28 text-center">
      {icon === "spin" && <Loader2 className="size-9 animate-spin text-brand" />}
      <h1 className="mt-4 text-2xl font-bold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
