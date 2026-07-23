"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useAction, useQuery } from "convex/react";
import { Target, Ticket } from "lucide-react";
import posthog from "posthog-js";

import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import {
  ResumeDropzone,
  type ResumeFileType,
} from "@/components/upload/resume-dropzone";
import { FreeQuotaBadge } from "@/components/analysis/free-quota-badge";
import { BuyAnalysisButton } from "@/components/analyze/buy-analysis-button";
import { useAnonId } from "@/hooks/use-anon-id";

/**
 * The upload → analyze flow, shared by the public `/analyze/upload` page and
 * the signed-in dashboard "Analyze" tab. `showHeader` hides the marketing-style
 * hero when embedded inside the dashboard shell.
 */
export function UploadAnalyzeFlow({
  showHeader = true,
  reportBase = "/dashboard/analysis",
  compactTitle = "Analyze a resume",
  compactSubtitle = "Upload a PDF or DOCX to get a fresh score and report.",
}: {
  showHeader?: boolean;
  /** Base path the report lives under. Defaults to the in-dashboard report. */
  reportBase?: string;
  /** Heading text used when `showHeader` is false (embedded in the dashboard). */
  compactTitle?: string;
  compactSubtitle?: string;
}) {
  const router = useRouter();
  const anonId = useAnonId();
  const quota = useQuery(api.anonymous.getMyQuotaStatus, {});
  const credits = useQuery(api.credits.getMyAnalysisCredits, {});

  const generateUploadUrl = useMutation(api.uploads.generateUploadUrl);
  const saveUpload = useMutation(api.uploads.saveUpload);
  const startAnalysis = useAction(api.actions.analyze.startFromUpload);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const hasCredit = (credits ?? 0) > 0;
  // Only truly blocked when the free allowance is spent AND no paid credit.
  const outOfQuota = quota ? !quota.allowed && !hasCredit : false;
  // Free spent but a paid credit will cover this run.
  const usingCredit = quota ? !quota.allowed && hasCredit : false;

  async function handleFile(file: File, fileType: ResumeFileType) {
    if (!anonId) return;
    setError(null);
    setBusy(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!res.ok) throw new Error("Upload failed");
      const { storageId } = await res.json();

      const uploadId = await saveUpload({
        storageId,
        fileName: file.name,
        fileType,
        sizeBytes: file.size,
        anonId,
      });

      const trimmedTargetRole = targetRole.trim();
      const trimmedJobDescription = jobDescription.trim();
      const { analysisId } = await startAnalysis({
        uploadId,
        anonId,
        targetRole: trimmedTargetRole || undefined,
        jobDescription: trimmedJobDescription || undefined,
      });
      posthog.capture("resume_upload_analysis_started", {
        file_type: fileType,
        has_target_role: Boolean(trimmedTargetRole),
        has_job_description: Boolean(trimmedJobDescription),
        using_paid_credit: usingCredit,
      });
      router.push(`${reportBase}/${analysisId}`);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error && err.message.includes("limit")
          ? "You've reached today's free analysis limit."
          : "Something went wrong analyzing your resume. Please try again."
      );
      setBusy(false);
    }
  }

  return (
    <div className={showHeader ? "mx-auto max-w-2xl" : "max-w-2xl"}>
      {showHeader ? (
        <div className="text-center">
          <Badge variant="eyebrow">UPLOAD</Badge>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Drop it in, get your <UnderlineHighlight>score.</UnderlineHighlight>
          </h1>
          <div className="mt-6 flex justify-center">
            <FreeQuotaBadge />
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight">{compactTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {compactSubtitle}
            </p>
          </div>
          <FreeQuotaBadge />
        </div>
      )}

      <div className={showHeader ? "mt-10" : "mt-6"}>
        {outOfQuota ? (
          <BrutalCard className="p-8 text-center">
            <h2 className="text-xl font-bold tracking-tight">
              You&apos;ve used all 3 free analyses today
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Your free analyses reset tomorrow — or grab another one now for the
              same price as a resume optimization.
            </p>
            <div className="mt-5">
              <BuyAnalysisButton />
            </div>
          </BrutalCard>
        ) : (
          <>
            {usingCredit && (
              <div className="mb-6 flex items-center gap-2 rounded-xl border-2 border-foreground/15 bg-brand/10 px-4 py-2.5 text-sm font-medium">
                <Ticket className="size-4 text-brand" />
                Using a paid analysis credit
                {typeof credits === "number" ? ` · ${credits} left` : ""}
              </div>
            )}
            <BrutalCard className="mb-6 p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Target className="size-4 text-brand" />
                <h3 className="text-sm font-bold tracking-tight">
                  Tailor to a job{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </h3>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Add a role or paste a job description and we&apos;ll score your
                resume against it — and tailor the optimized version to match.
              </p>
              <div className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="targetRole">Target role</Label>
                  <Input
                    id="targetRole"
                    placeholder="e.g. Senior Frontend Engineer"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    disabled={busy}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="jobDescription">Job description</Label>
                  <Textarea
                    id="jobDescription"
                    placeholder="Paste the job description here…"
                    rows={5}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    disabled={busy}
                  />
                </div>
              </div>
            </BrutalCard>
            <ResumeDropzone onFile={handleFile} busy={busy} disabled={!anonId} />
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Don&apos;t have a resume yet?{" "}
              <Link
                href="/dashboard/build"
                className="font-semibold text-brand underline underline-offset-4 hover:no-underline"
              >
                Create one from scratch
              </Link>
            </p>
          </>
        )}
        {error && (
          <p className="mt-4 text-center text-sm text-[#e5573f]">{error}</p>
        )}
      </div>
    </div>
  );
}
