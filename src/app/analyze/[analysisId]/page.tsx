"use client";

import { use } from "react";

import { AnalysisReport } from "@/components/analysis/analysis-report";

export default function AnalysisReportPage({
  params,
}: {
  params: Promise<{ analysisId: string }>;
}) {
  const { analysisId } = use(params);
  return (
    <div className="px-4 py-12 sm:px-6 lg:px-8">
      <AnalysisReport analysisId={analysisId} />
    </div>
  );
}
