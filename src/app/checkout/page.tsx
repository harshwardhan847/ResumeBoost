import { redirect } from "next/navigation";

// Checkout now lives inside the dashboard. Preserve the analysisId/offer query.
export default async function CheckoutRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  if (typeof sp.analysisId === "string") qs.set("analysisId", sp.analysisId);
  if (typeof sp.offer === "string") qs.set("offer", sp.offer);
  const q = qs.toString();
  redirect(`/dashboard/checkout${q ? `?${q}` : ""}`);
}
