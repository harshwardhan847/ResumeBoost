"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileSearch,
  Wand2,
  PencilLine,
  Clock,
  Download,
  CreditCard,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/analyze", label: "Analyze", icon: FileSearch },
  { href: "/dashboard/generate", label: "Generate", icon: Wand2 },
  { href: "/dashboard/build", label: "Build", icon: PencilLine },
  { href: "/dashboard/history", label: "History", icon: Clock },
  { href: "/dashboard/downloads", label: "Downloads", icon: Download },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
];

/**
 * Persistent dashboard navigation: a vertical sidebar on desktop, a
 * horizontally-scrollable tab bar on mobile. Active tab is route-highlighted.
 */
export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Dashboard"
      className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
    >
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname?.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-semibold transition-colors",
              active
                ? "border-foreground bg-brand text-brand-foreground shadow-hard-sm"
                : "border-transparent text-foreground/70 hover:border-foreground/20 hover:bg-muted"
            )}
          >
            <Icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
