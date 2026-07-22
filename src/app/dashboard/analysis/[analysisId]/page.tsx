"use client";

import { use } from "react";

import { RequireAuth } from "@/components/dashboard/require-auth";
import { AnalysisReport } from "@/components/analysis/analysis-report";

export default function DashboardAnalysisPage({
  params,
}: {
  params: Promise<{ analysisId: string }>;
}) {
  const { analysisId } = use(params);
  return (
    <RequireAuth>
      <AnalysisReport analysisId={analysisId} />
    </RequireAuth>
  );
}
