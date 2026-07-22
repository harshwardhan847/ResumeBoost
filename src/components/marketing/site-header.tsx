import Link from "next/link";
import { Sparkles } from "lucide-react";

import { HeaderAuth } from "@/components/marketing/header-auth";
import { SiteMobileNav } from "@/components/marketing/site-mobile-nav";

const NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
];

function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-foreground/10 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl border-2 border-foreground bg-brand">
            <Sparkles className="size-4 text-brand-foreground" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-bold tracking-tight">ResumeBoost</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <HeaderAuth />
          <SiteMobileNav links={NAV_LINKS} />
        </div>
      </div>
    </header>
  );
}

export { SiteHeader };
