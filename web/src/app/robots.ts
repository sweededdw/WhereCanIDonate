import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Search results are endless combinations of the same listings.
      disallow: ["/search"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
