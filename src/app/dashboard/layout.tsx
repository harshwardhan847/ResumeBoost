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
        <div className="grid w-full gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[15rem_1fr] lg:gap-10 lg:px-10 lg:py-10">
          <aside className="hidden lg:block lg:sticky lg:top-24 lg:self-start">
            <DashboardSidebar />
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </main>
      <Toaster position="top-center" />
    </div>
  );
}
