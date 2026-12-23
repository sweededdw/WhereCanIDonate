import type { MetadataRoute } from "next";
import { TAXONOMY, isComingLater } from "@/data/taxonomy";
import { LOCATIONS } from "@/lib/search";
import { SITE_URL } from "@/lib/site";
import { generateStaticParams as donatePages } from "./donate/[category]/[town]/page";

// Every page worth finding from a search engine: the main pages, each
// category, each place and each "Donate X in Y" page. Search results, the
// admin page and the site plan are left out (see robots.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE_URL}${path}`;
  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/needed-now"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/categories"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/drives"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/nobody-takes-it"), changeFrequency: "monthly", priority: 0.7 },
    { url: url("/suggest"), changeFrequency: "yearly", priority: 0.3 },
    ...TAXONOMY.filter((c) => !isComingLater(c)).map((c) => ({
      url: url(`/categories/${c.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...donatePages().map((p) => ({
      url: url(`/donate/${p.category}/${p.town}`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...LOCATIONS.map((l) => ({
      url: url(`/places/${l.id}`),
      ...(l.lastVerified ? { lastModified: l.lastVerified } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
