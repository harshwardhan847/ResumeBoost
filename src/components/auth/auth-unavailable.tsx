import Link from "next/link";

import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";

/** Shown on auth pages when Clerk keys aren't configured yet, so the app
 * doesn't crash during placeholder-env development. */
export function AuthUnavailable() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <BrutalCard className="w-full p-8">
        <h1 className="text-2xl font-bold tracking-tight">
          Sign-in isn&apos;t configured yet
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Authentication is powered by Clerk, which needs API keys set in the
          environment. Add <code className="font-mono">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code>{" "}
          and <code className="font-mono">CLERK_SECRET_KEY</code> to enable it.
          The free resume analysis works without signing in.
        </p>
        <Button variant="pill" className="mt-6 w-full" render={<Link href="/analyze" />}>
          Analyze a resume for free
        </Button>
      </BrutalCard>
    </div>
  );
}
