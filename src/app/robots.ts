import type { MetadataRoute } from "next";

import { absoluteUrl, SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private / app-only routes hold no SEO value and shouldn't be indexed.
      disallow: [
        "/dashboard",
        "/checkout",
        "/analyze",
        "/build",
        "/sign-in",
        "/sign-up",
      ],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}
