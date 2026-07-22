import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { Toaster } from "@/components/ui/sonner";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <DashboardHeader />
      <main className="flex-1">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[13rem_1fr] lg:py-10 lg:pl-8">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <DashboardSidebar />
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </main>
      <Toaster position="top-center" />
    </div>
  );
}
