"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Clock,
  Download,
  CreditCard,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/history", label: "History", icon: Clock },
  { href: "/dashboard/downloads", label: "Downloads", icon: Download },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
];

/** Tab-like nav between the dashboard sections, active-highlighted by route. */
export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-2 border-b-2 border-foreground/10 pb-4">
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
            className={cn(
              "flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors",
              active
                ? "border-foreground bg-brand text-brand-foreground shadow-hard-sm"
                : "border-transparent text-foreground/70 hover:border-foreground/20 hover:bg-muted"
            )}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
