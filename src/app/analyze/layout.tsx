import { SiteHeader } from "@/components/marketing/site-header";
import { Toaster } from "@/components/ui/sonner";

export default function AnalyzeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <Toaster position="top-center" />
    </div>
  );
}
