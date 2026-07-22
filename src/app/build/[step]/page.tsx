import { redirect } from "next/navigation";

// Preserve the wizard step on redirect into the dashboard builder.
export default async function BuildStepRedirect({
  params,
}: {
  params: Promise<{ step: string }>;
}) {
  const { step } = await params;
  redirect(`/dashboard/build/${step}`);
}
