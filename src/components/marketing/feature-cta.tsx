import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Feature-page CTA. The whole app is login-gated now, so every visitor is sent
 * to the matching dashboard tab; a signed-out user hits the dashboard's
 * RequireAuth gate, signs in, and lands right back on the feature.
 */
export function FeatureCta({ href, label }: { href: string; label: string }) {
  return (
    <Button variant="pill" size="xl" render={<Link href={href} />}>
      {label}
      <ArrowRight className="size-4" />
    </Button>
  );
}
