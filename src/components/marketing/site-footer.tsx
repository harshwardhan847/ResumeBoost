import Link from "next/link";
import { Sparkles } from "lucide-react";

import { FEATURES } from "@/lib/features";

const FOOTER_LINKS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Features",
    links: [
      { href: "/features", label: "All features" },
      ...FEATURES.map((f) => ({
        href: `/features/${f.slug}`,
        label: f.name,
      })),
    ],
  },
  {
    title: "Product",
    links: [
      { href: "/#how-it-works", label: "How it works" },
      { href: "/pricing", label: "Pricing" },
      { href: "/dashboard/analyze", label: "Analyze for free" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/legal/privacy", label: "Privacy" },
      { href: "/legal/terms", label: "Terms" },
    ],
  },
];

function SiteFooter() {
  return (
    <footer className="border-t border-foreground/10 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 sm:flex-row">
          <div className="max-w-xs">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg border-2 border-foreground bg-brand">
                <Sparkles className="size-3.5 text-brand-foreground" strokeWidth={2.5} />
              </span>
              <span className="text-base font-bold tracking-tight">ResumeBoost</span>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">
              Free AI resume analysis, and an optimized resume, cover letter,
              and LinkedIn profile whenever you&apos;re ready to pay for one.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:flex sm:gap-16">
            {FOOTER_LINKS.map((group) => (
              <div key={group.title}>
                <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                  {group.title}
                </p>
                <ul className="mt-3 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 border-t border-foreground/10 pt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} ResumeBoost. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export { SiteFooter };
