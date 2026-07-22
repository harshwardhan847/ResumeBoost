"use client";

import { SiteHeader } from "@/components/marketing/site-header";
import { BuilderProvider } from "@/components/builder/builder-context";
import { RequireAuth } from "@/components/dashboard/require-auth";
import { Toaster } from "@/components/ui/sonner";

export default function BuildLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <BuilderProvider>
      <div className="flex min-h-full flex-1 flex-col bg-background">
        <SiteHeader />
        <main className="flex-1">
          <RequireAuth
            title="Sign in to build your resume"
            description="Create a free account to build and analyze your resume — 3 free analyses a day."
          >
            {children}
          </RequireAuth>
        </main>
      </div>
      <Toaster position="top-center" />
    </BuilderProvider>
  );
}
