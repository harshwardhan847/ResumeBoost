import type { Metadata } from "next";

import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "The terms covering ResumeBoost's one-time paid plans and generated files.",
  path: "/legal/terms",
});

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold tracking-tight">Terms of Service</h1>
      <div className="mt-8 space-y-6 text-muted-foreground">
        <p>
          Paid plans are one-time purchases for a single set of generated
          files (resume, and optionally a cover letter and LinkedIn content).
          There are no subscriptions and nothing recurring to cancel.
        </p>
        <p>
          ResumeBoost improves the wording, structure, and formatting of the
          information you provide. It does not verify factual accuracy and
          will never add experience, employers, skills, or achievements that
          were not present in your original resume or manual entry.
        </p>
        <p>
          You are responsible for reviewing generated content before using
          it in a real job application.
        </p>
        <p>
          This is placeholder terms copy — replace with reviewed legal
          language before taking real payments in production.
        </p>
      </div>
    </div>
  );
}
