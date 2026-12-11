import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

// Every crawler, including AI search and retrieval bots (GPTBot, OAI-SearchBot,
// ClaudeBot, PerplexityBot, Google-Extended, Bingbot), may crawl all pages.
// Only the form API endpoints are excluded. /_next/ must stay crawlable so
// search engines can render CSS and JavaScript.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
