import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Search results are endless combinations of the same listings; the
      // admin page and the site plan aren't for the public.
      disallow: ["/search", "/admin", "/workup"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
