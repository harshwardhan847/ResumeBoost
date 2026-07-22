import type { Metadata } from "next";

/**
 * Central SEO config. Set `NEXT_PUBLIC_SITE_URL` to the production origin
 * (e.g. https://resumeboost.app) so canonical URLs, Open Graph, the sitemap,
 * and JSON-LD all resolve to real absolute URLs. The fallback is only used in
 * local/dev.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://resumeboost.app"
).replace(/\/$/, "");

export const SITE_NAME = "ResumeBoost";

export const SITE_DESCRIPTION =
  "Upload your resume for a free AI analysis — ATS score, interview readiness, keyword match, grammar, and readability. Then optimize your resume, cover letter, and LinkedIn profile for one low price.";

export const SITE_KEYWORDS = [
  "resume analysis",
  "ATS resume checker",
  "AI resume optimizer",
  "resume score",
  "ATS score checker",
  "resume optimization",
  "cover letter generator",
  "LinkedIn profile optimizer",
  "resume builder",
  "interview readiness",
];

export const absoluteUrl = (path = "/") =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * Builds a page's `Metadata` with a canonical URL and Open Graph / Twitter
 * cards derived from a single title + description. Use on every indexable page.
 */
export function pageMetadata({
  title,
  description,
  path,
  keywords,
  noindex,
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noindex?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  // The root layout sets `title.template = "%s | ResumeBoost"`, so the passed
  // `title` must NOT include the brand (it's appended automatically for the
  // <title> tag). Open Graph / Twitter titles aren't templated, so we brand
  // them here.
  const ogTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    keywords: keywords ?? SITE_KEYWORDS,
    alternates: { canonical: url },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      title: ogTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
    },
  };
}

/** Organization + WebSite JSON-LD for the site root. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/features?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

/** BreadcrumbList JSON-LD from an ordered list of {name, path}. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** FAQPage JSON-LD from question/answer pairs. */
export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
