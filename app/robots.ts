import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    // Pagefind's files serve the search box only. /_next/ stays open: Google needs its CSS and JS to render pages.
    rules: { userAgent: "*", allow: "/", disallow: "/pagefind/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
