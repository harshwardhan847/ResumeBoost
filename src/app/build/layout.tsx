"use client";

import { SiteHeader } from "@/components/marketing/site-header";
import { BuilderProvider } from "@/components/builder/builder-context";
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
        <main className="flex-1">{children}</main>
      </div>
      <Toaster position="top-center" />
    </BuilderProvider>
  );
}
