import { redirect } from "next/navigation";

// Deliverables now live inside the dashboard. Preserve the orderId query.
export default async function CheckoutSuccessRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  if (typeof sp.orderId === "string") qs.set("orderId", sp.orderId);
  const q = qs.toString();
  redirect(`/dashboard/checkout/success${q ? `?${q}` : ""}`);
}
