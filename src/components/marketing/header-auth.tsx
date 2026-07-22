"use client";

import Link from "next/link";
import { useAuth, UserButton } from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import { isClerkConfigured } from "@/components/providers/app-providers";

/** Right-side auth controls in the header. Clerk hooks only run when a
 * provider is mounted (isClerkConfigured), so this stays safe in the
 * placeholder-env free flow. */
export function HeaderAuth() {
  if (!isClerkConfigured) {
    return (
      <>
        <Link
          href="/sign-in"
          className="hidden text-sm font-medium text-foreground/80 transition-colors hover:text-foreground sm:block"
        >
          Sign in
        </Link>
        <Button variant="pill" render={<Link href="/dashboard/analyze" />}>
          Analyze for free
        </Button>
      </>
    );
  }
  return <HeaderAuthClerk />;
}

function HeaderAuthClerk() {
  const { isSignedIn } = useAuth();

  if (isSignedIn) {
    return (
      <>
        <Link
          href="/dashboard"
          className="hidden text-sm font-medium text-foreground/80 transition-colors hover:text-foreground sm:block"
        >
          Dashboard
        </Link>
        <Button variant="pill" render={<Link href="/dashboard/analyze" />}>
          Analyze
        </Button>
        <UserButton />
      </>
    );
  }

  return (
    <>
      <Link
        href="/sign-in"
        className="hidden text-sm font-medium text-foreground/80 transition-colors hover:text-foreground sm:block"
      >
        Sign in
      </Link>
      <Button variant="pill" render={<Link href="/dashboard/analyze" />}>
        Analyze for free
      </Button>
    </>
  );
}
