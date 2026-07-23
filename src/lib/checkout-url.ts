/**
 * Single source of truth for building the checkout URL, so every "optimize /
 * generate" CTA across the app links to the same canonical route with a
 * consistent param set (and never to a dead-end `/checkout` without an
 * analysis).
 */
export function checkoutHref(
  analysisId: string | null | undefined,
  opts: { intro?: boolean } = {}
): string {
  const params = new URLSearchParams();
  if (analysisId) params.set("analysisId", analysisId);
  if (opts.intro) params.set("offer", "intro");
  const qs = params.toString();
  return `/dashboard/checkout${qs ? `?${qs}` : ""}`;
}
