import { redirect } from "next/navigation";

// Reports live in the dashboard now; preserve the analysis id on redirect.
export default async function AnalysisReportRedirect({
  params,
}: {
  params: Promise<{ analysisId: string }>;
}) {
  const { analysisId } = await params;
  redirect(`/dashboard/analysis/${analysisId}`);
}
