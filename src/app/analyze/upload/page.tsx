"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useAction } from "convex/react";

import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { UnderlineHighlight } from "@/components/ui/underline-highlight";
import {
  ResumeDropzone,
  type ResumeFileType,
} from "@/components/upload/resume-dropzone";
import { FreeQuotaBadge } from "@/components/analysis/free-quota-badge";
import { useAnonId } from "@/hooks/use-anon-id";
import { useFreeQuota } from "@/hooks/use-free-quota";

export default function UploadPage() {
  const router = useRouter();
  const anonId = useAnonId();
  const quota = useFreeQuota(anonId);

  const generateUploadUrl = useMutation(api.uploads.generateUploadUrl);
  const saveUpload = useMutation(api.uploads.saveUpload);
  const startAnalysis = useAction(api.actions.analyze.startFromUpload);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const outOfQuota = quota ? !quota.allowed : false;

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

      const { analysisId } = await startAnalysis({ uploadId, anonId });
      router.push(`/analyze/${analysisId}`);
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
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <Badge variant="eyebrow">UPLOAD</Badge>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Drop it in, get your{" "}
          <UnderlineHighlight>score.</UnderlineHighlight>
        </h1>
        <div className="mt-6 flex justify-center">
          <FreeQuotaBadge />
        </div>
      </div>

      <div className="mt-10">
        {outOfQuota ? (
          <BrutalCard className="p-8 text-center">
            <h2 className="text-xl font-bold tracking-tight">
              You&apos;ve used all 3 free analyses today
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Your free analyses reset tomorrow. In the meantime, you can still
              optimize a resume you&apos;ve already analyzed.
            </p>
          </BrutalCard>
        ) : (
          <ResumeDropzone onFile={handleFile} busy={busy} disabled={!anonId} />
        )}
        {error && (
          <p className="mt-4 text-center text-sm text-[#e5573f]">{error}</p>
        )}
      </div>
    </div>
  );
}
