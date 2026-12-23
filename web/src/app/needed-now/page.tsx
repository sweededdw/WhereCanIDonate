import type { Metadata } from "next";
import { Suspense } from "react";
import { ORGS } from "@/components/OrgDetails";
import { ancestors, categoryName } from "@/lib/categories";
import { LOCATIONS, matchCategories } from "@/lib/search";
import { NeededList, NeededListFromUrl, type NeedEntry } from "./NeededList";

export const metadata: Metadata = {
  title: "Needed now",
  description:
    "What food pantries, shelters and other groups around Boston say they're short on right now, in their own words, with where to drop it off.",
};

// One entry per organization that lists urgent needs on its own website
// (urgentNow in data/orgs.json). Each item is tagged with the top-level
// category the search matcher finds in it, for the filter chips.
function topicOf(text: string): string | null {
  const m = matchCategories(text);
  const slug = m.direct[0];
  if (!slug) return null;
  const chain = [slug, ...ancestors(slug)];
  return categoryName(chain[chain.length - 1]);
}

function buildEntries(): { entries: NeedEntry[]; topics: string[] } {
  const counts = new Map<string, number>();
  const entries: NeedEntry[] = [];
  for (const [orgId, org] of Object.entries(ORGS)) {
    if (!org.urgentNow?.length) continue;
    const places = LOCATIONS.filter((l) => l.orgId === orgId).map((l) => ({
      id: l.id,
      name: l.name,
      town: l.cities[0] ?? null,
      lat: l.lat,
      lng: l.lng,
      mapped: l.precision !== "region",
    }));
    if (!places.length) continue;
    const topics = new Set<string>();
    const items = org.urgentNow.map((text) => {
      const t = topicOf(text);
      if (t) topics.add(t);
      return text.trim();
    });
    for (const t of topics) counts.set(t, (counts.get(t) ?? 0) + 1);
    entries.push({
      orgId,
      name: org.name,
      items,
      topics: [...topics],
      lastChecked: org.lastChecked,
      wishlistUrl: org.wishlistUrl,
      places,
    });
  }
  entries.sort((a, b) => b.lastChecked.localeCompare(a.lastChecked) || a.name.localeCompare(b.name));
  const topics = [...counts.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([t]) => t);
  return { entries, topics };
}

export default function NeededNowPage() {
  const { entries, topics } = buildEntries();
  return (
    <div className="mx-auto max-w-3xl px-5 pt-14">
      <h1 className="page-title">Needed now</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-2">
        What <span className="tnum">{entries.length}</span> local groups say they&rsquo;re short on, in their own words. Give these first and
        your donation goes straight to use.
      </p>
      <Suspense fallback={<NeededList entries={entries} topics={topics} zip={null} />}>
        <NeededListFromUrl entries={entries} topics={topics} />
      </Suspense>
    </div>
  );
}
