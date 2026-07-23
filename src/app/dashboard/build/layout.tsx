"use client";

import { BuilderProvider } from "@/components/builder/builder-context";
import { RequireAuth } from "@/components/dashboard/require-auth";

/**
 * The manual resume builder now lives inside the dashboard shell (header +
 * sidebar come from the parent dashboard layout). This layer only adds the
 * builder's draft context and the auth gate, so the whole wizard stays under
 * /dashboard and never bounces the user out to a marketing route.
 */
export default function DashboardBuildLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <BuilderProvider>
      <RequireAuth
        title="Sign in to build your resume"
        description="Create a free account to build and analyze your resume — a free analysis every day."
      >
        {children}
      </RequireAuth>
    </BuilderProvider>
  );
}
