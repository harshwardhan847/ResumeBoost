"use client";

import { useCallback, useRef, useState } from "react";
import { FileUp, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const ACCEPTED = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
} as const;

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export type ResumeFileType = "pdf" | "docx";

export function ResumeDropzone({
  onFile,
  busy,
  disabled,
}: {
  onFile: (file: File, fileType: ResumeFileType) => void;
  busy?: boolean;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handle = useCallback(
    (file: File | undefined) => {
      setError(null);
      if (!file) return;
      const byExt = file.name.toLowerCase().endsWith(".pdf")
        ? "pdf"
        : file.name.toLowerCase().endsWith(".docx")
          ? "docx"
          : null;
      const fileType = (ACCEPTED[file.type as keyof typeof ACCEPTED] ??
        byExt) as ResumeFileType | null;
      if (!fileType) {
        setError("Please upload a PDF or DOCX file.");
        return;
      }
      if (file.size > MAX_BYTES) {
        setError("File is too large — max 8 MB.");
        return;
      }
      onFile(file, fileType);
    },
    [onFile]
  );

  const interactive = !busy && !disabled;

  return (
    <div>
      <button
        type="button"
        disabled={!interactive}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (interactive) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (interactive) handle(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-foreground/30 bg-card px-6 py-14 text-center transition-colors",
          dragging && "border-brand bg-brand/5",
          interactive ? "cursor-pointer hover:border-foreground" : "opacity-60"
        )}
      >
        {busy ? (
          <Loader2 className="size-8 animate-spin text-brand" />
        ) : (
          <span className="flex size-12 items-center justify-center rounded-xl border-2 border-foreground bg-brand">
            <FileUp className="size-5 text-brand-foreground" />
          </span>
        )}
        <span className="text-base font-semibold">
          {busy ? "Analyzing your resume…" : "Drop your resume here"}
        </span>
        <span className="text-sm text-muted-foreground">
          {busy
            ? "This takes a few seconds."
            : "PDF or DOCX, up to 8 MB — or click to browse"}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(e) => handle(e.target.files?.[0])}
        />
      </button>
      {error && <p className="mt-3 text-sm text-[#e5573f]">{error}</p>}
    </div>
  );
}
