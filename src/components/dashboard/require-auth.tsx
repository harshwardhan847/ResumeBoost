"use client";

import { SignInButton, useAuth } from "@clerk/nextjs";

import { isClerkConfigured } from "@/components/providers/app-providers";
import { AuthUnavailable } from "@/components/auth/auth-unavailable";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Auth gate for every /dashboard page. Clerk hooks throw when no
 * ClerkProvider is mounted, and the provider is only mounted when
 * `isClerkConfigured` is true (see app-providers.tsx). So this outer
 * component checks the build-time constant WITHOUT calling any Clerk hook,
 * and only ever mounts `RequireAuthGate` (which freely calls `useAuth`) when
 * a provider is guaranteed to exist.
 */
export function RequireAuth({
  children,
  title = "Sign in to view your dashboard",
  description = "Your analyses, downloads, and payment history live here once you're signed in.",
}: {
  children: React.ReactNode;
  title?: string;
  description?: string;
}) {
  if (!isClerkConfigured) {
    return <AuthUnavailable />;
  }
  return (
    <RequireAuthGate title={title} description={description}>
      {children}
    </RequireAuthGate>
  );
}

function RequireAuthGate({
  children,
  title,
  description,
}: {
  children: React.ReactNode;
  title: string;
  description: string;
}) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
        <BrutalCard className="w-full p-8">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{description}</p>
          <SignInButton mode="modal">
            <Button variant="pill" className="mt-6 w-full">
              Sign in
            </Button>
          </SignInButton>
        </BrutalCard>
      </div>
    );
  }

  return <>{children}</>;
}
