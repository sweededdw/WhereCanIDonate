// Every place the item finder can show, typed. Server-only: it pulls in the
// full research dataset (several MB), so client components import types only.
//
// Two sources feed it:
//   1. RESEARCH: locations.json, written by scripts/import-research.ts from
//      data/organizations.json. Each organization's details were read from its
//      own website; the pages read are kept in orgs.json with the date checked.
//   2. ADDED_PLACES below: places entered by hand. Adding one takes a single
//      entry, and the type makes the source page and check date required.
//
// Unknown fields stay null. The UI shows "Call to confirm" for them rather
// than guessing, because a wrong address wastes someone's trip.

import research from "./locations.json";
import orgs from "./orgs.json";
import type { Location } from "@/lib/search";

export type Place = Location & {
  /** The page the details were taken from: the organization's own site. */
  sourceUrl: string;
  /** Every page read for this organization, when there was more than one. */
  sources: string[];
  /** ISO date the details were last checked against the source. */
  checked: string;
};

/** A hand-entered place. Leave a field null when the source doesn't say. */
export type PlaceEntry = Omit<Place, "sources" | "verified" | "lastVerified"> & { sources?: string[] };

// Example entry, kept as a comment so it never shows on the site:
// {
//   id: "example-thrift-somerville",
//   orgId: "example-thrift",
//   orgName: "Example Thrift",
//   orgType: "nonprofit",
//   name: "Example Thrift, Somerville",
//   address: "1 Example St",
//   cities: ["Somerville"],
//   zip: "02143",
//   lat: 42.38, lng: -71.1, precision: "address",
//   categories: ["clothing-adult", "books"],
//   general: ["clothing-adult", "books"], named: [], refuses: [],
//   doesNotAccept: ["mattresses"],
//   minCondition: "used",
//   methods: ["drop_off"],
//   phone: null, email: null, website: "https://example.org/donate",
//   season: null, notes: null,
//   hours: [], hoursNote: "Drop-offs Tue-Sat 10am-4pm",
//   sourceUrl: "https://example.org/donate", checked: "2026-12-22",
// },
export const ADDED_PLACES: PlaceEntry[] = [];

type OrgRecord = { sources?: string[]; lastChecked?: string | null; website?: string | null };
const ORGS = orgs as unknown as Record<string, OrgRecord>;

function fromResearch(loc: Location): Place | null {
  // Only places confirmed on the organization's own site are shown.
  if (!loc.verified) return null;
  const org = loc.orgId ? ORGS[loc.orgId] : undefined;
  const sources = org?.sources?.length ? org.sources : loc.website ? [loc.website] : [];
  const sourceUrl = loc.website ?? sources[0];
  const checked = loc.lastVerified ?? org?.lastChecked ?? null;
  if (!sourceUrl || !checked) return null;
  return { ...loc, sourceUrl, sources, checked };
}

function fromEntry(e: PlaceEntry): Place {
  return { ...e, sources: e.sources ?? [e.sourceUrl], verified: true, lastVerified: e.checked };
}

export const PLACES: Place[] = [
  ...(research as Location[]).map(fromResearch).filter((p): p is Place => p !== null),
  ...ADDED_PLACES.map(fromEntry),
];
