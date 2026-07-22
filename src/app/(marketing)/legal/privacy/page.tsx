import type { Metadata } from "next";

import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How ResumeBoost processes and protects the resume data you upload or enter.",
  path: "/legal/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
      <div className="mt-8 space-y-6 text-muted-foreground">
        <p>
          ResumeBoost processes the resume you upload (or the details you
          enter manually) to generate an analysis and, if you purchase a
          plan, an optimized resume, cover letter, and LinkedIn content.
        </p>
        <p>
          Anonymous, pre-login usage is tracked only by a signed session
          identifier stored in your browser, used to enforce the free daily
          analysis limit. If you create an account, your prior anonymous
          activity is linked to it so your history carries over.
        </p>
        <p>
          Uploaded and generated files are stored securely and are only
          accessible to your account or anonymous session. You can request
          deletion of your data at any time by contacting support.
        </p>
        <p>
          This is placeholder policy copy — replace with reviewed legal
          language before taking real payments or user data in production.
        </p>
      </div>
    </div>
  );
}
