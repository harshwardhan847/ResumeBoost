"use client";

import { RequireAuth } from "@/components/dashboard/require-auth";
import { UploadAnalyzeFlow } from "@/components/analyze/upload-flow";
import { Badge } from "@/components/ui/badge";

export default function DashboardAnalyzePage() {
  return (
    <RequireAuth>
      <div>
        <Badge variant="eyebrow">ANALYZE</Badge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          New analysis
        </h1>
        <p className="mt-2 text-muted-foreground">
          Upload a resume, optionally tailor it to a job, and get an instant
          score and report.
        </p>
        <div className="mt-8">
          <UploadAnalyzeFlow showHeader={false} reportBase="/dashboard/analysis" />
        </div>
      </div>
    </RequireAuth>
  );
}
