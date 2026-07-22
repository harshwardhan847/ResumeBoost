"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import { isClerkConfigured } from "@/components/providers/app-providers";

/**
 * Feature-page CTA that deep-links a signed-in user straight to the matching
 * dashboard tab, while anonymous visitors go through the public flow. Falls
 * back to the public href when Clerk isn't configured.
 */
export function FeatureCta({
  anonHref,
  authedHref,
  label,
}: {
  anonHref: string;
  authedHref: string;
  label: string;
}) {
  if (!isClerkConfigured) {
    return <Cta href={anonHref} label={label} />;
  }
  return <FeatureCtaInner anonHref={anonHref} authedHref={authedHref} label={label} />;
}

function FeatureCtaInner({
  anonHref,
  authedHref,
  label,
}: {
  anonHref: string;
  authedHref: string;
  label: string;
}) {
  const { isSignedIn } = useAuth();
  return <Cta href={isSignedIn ? authedHref : anonHref} label={label} />;
}

function Cta({ href, label }: { href: string; label: string }) {
  return (
    <Button variant="pill" size="xl" render={<Link href={href} />}>
      {label}
      <ArrowRight className="size-4" />
    </Button>
  );
}
