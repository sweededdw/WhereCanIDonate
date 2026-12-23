// The item finder: which places take every item the visitor picked, nearest
// first. Pure apart from the default place list, so tests can pass fixtures.

import { ITEMS, ITEM_BY_ID, type DonationItem } from "@/data/items";
import type { Place } from "@/data/places";
import { lookupZip, milesBetween, zipStatus } from "./places";

export { zipStatus };
import {
  categoryMatch, matchCategories, refusal, seasonStatus,
  type Condition, type Match, type Method,
} from "./search";

const QUALITY: Record<Condition, number> = { worn: 0, used: 1, like_new: 2, new: 3 };

/** Whether a place takes an item, and any rule the donor should read first. */
export type Acceptance = { caution: string | null };

const matchers = new Map<string, Match>();
const matcherFor = (item: DonationItem) => {
  let m = matchers.get(item.query);
  if (!m) matchers.set(item.query, (m = matchCategories(item.query)));
  return m;
};

/** Does this place take this item? null when it doesn't. */
export function accepts(place: Place, item: DonationItem): Acceptance | null {
  const m = matcherFor(item);
  if (!m.expanded) return null;
  const condition = item.condition ?? null;
  const rule = refusal(place, item.query, condition);
  if (rule?.hard) return null;
  const c = categoryMatch(place, m);
  if (!c.match) return null;
  if (condition && QUALITY[condition] < QUALITY[place.minCondition]) return null;
  if (rule) return { caution: `Check first: doesn't take ${rule.rule}` };
  if (c.partial) return { caution: `Takes only some ${item.name.toLowerCase()} items. Check their list first.` };
  return { caution: null };
}

// Which of the item list each place takes, worked out once per place.
const acceptCache = new WeakMap<Place, Map<string, Acceptance>>();
export function acceptedItems(place: Place): Map<string, Acceptance> {
  let hit = acceptCache.get(place);
  if (!hit) {
    hit = new Map();
    for (const item of ITEMS) {
      const a = accepts(place, item);
      if (a) hit.set(item.id, a);
    }
    acceptCache.set(place, hit);
  }
  return hit;
}

// ---------- the search ----------

/** One result as the browser receives it: plain data, small. */
export type PlaceResult = {
  id: string;
  orgId: string;
  orgName: string;
  /** The location's own name when it says more than the organization's name. */
  name: string | null;
  address: string | null;
  town: string;
  zip: string | null;
  lat: number;
  lng: number;
  /** Pinned at the town or ZIP, not the street address. */
  approx: boolean;
  /** Mail-in or region-wide: there is no place to drive to. */
  regional: boolean;
  miles: number | null;
  methods: Method[];
  hours: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  sourceUrl: string;
  checked: string;
  feeNote: string | null;
  notes: string | null;
  /** Ids of every item in the list that this place takes, picked ones first. */
  accepts: string[];
  /** Rules about the picked items worth reading before going. */
  cautions: string[];
  /** Other locations of the same organization that also match. */
  moreLocations: number;
  directionsUrl: string | null;
};

export type FindOutcome =
  | { status: "no-items"; zip: string }
  | { status: "invalid-zip"; zip: string; itemIds: string[] }
  | { status: "outside-area"; zip: string; itemIds: string[] }
  | {
      status: "ok";
      /** Empty when no ZIP was given: then every place is listed, by name. */
      zip: string;
      town: string;
      origin: { lat: number; lng: number } | null;
      itemIds: string[];
      /** Places to go to, nearest first, one per organization. */
      results: PlaceResult[];
      /** Mail-in and region-wide options that take everything picked. */
      regional: PlaceResult[];
    };

export type FindInput = {
  itemIds: string[];
  zip: string;
  now: Date;
  /** Most organizations to return. */
  limit?: number;
};

export function directionsUrl(p: Pick<Place, "address" | "cities" | "lat" | "lng" | "precision">) {
  if (p.precision === "region") return null;
  const dest = p.address ? `${p.address}, ${p.cities.join(", ")}, MA` : `${p.lat},${p.lng}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}

export function findPlaces(input: FindInput, places: Place[]): FindOutcome {
  const zip = input.zip.trim();
  const itemIds = input.itemIds.filter((id) => ITEM_BY_ID.has(id));
  if (!itemIds.length) return { status: "no-items", zip };
  // A ZIP is optional. Without one there are no distances, so places are
  // listed by name; with one that we can't place, say so.
  const z = zip ? zipStatus(zip) : "ok";
  if (z === "invalid") return { status: "invalid-zip", zip, itemIds };
  if (z === "outside") return { status: "outside-area", zip, itemIds };
  const where = zip ? lookupZip(zip)! : null;
  const origin = where ? { lat: where.lat, lng: where.lng } : null;

  const matched: { place: Place; acc: Map<string, Acceptance>; miles: number | null }[] = [];
  for (const place of places) {
    const acc = acceptedItems(place);
    if (!itemIds.every((id) => acc.has(id))) continue;
    if (place.season && !seasonStatus(place, input.now)?.active) continue;
    const miles = place.precision === "region" || !origin ? null : milesBetween(origin, place);
    matched.push({ place, acc, miles });
  }

  // Nearest first. Ties go by name so the order is stable.
  matched.sort(
    (a, b) => (a.miles ?? Infinity) - (b.miles ?? Infinity) || a.place.orgName.localeCompare(b.place.orgName),
  );

  // One card per organization (its nearest location); count the rest.
  const byOrg = new Map<string, { first: (typeof matched)[number]; more: number }>();
  for (const m of matched) {
    const key = m.place.orgId ?? m.place.orgName;
    const g = byOrg.get(key);
    if (g) g.more++;
    else byOrg.set(key, { first: m, more: 0 });
  }

  const toResult = ({ first: { place, acc, miles }, more }: { first: (typeof matched)[number]; more: number }): PlaceResult => {
    const picked = itemIds.filter((id) => acc.has(id));
    const others = ITEMS.map((i) => i.id).filter((id) => acc.has(id) && !picked.includes(id));
    const name = place.name && place.name !== place.orgName && !place.name.startsWith(place.orgName + ":") ? place.name : null;
    return {
      id: place.id,
      orgId: place.orgId ?? place.orgName,
      orgName: place.orgName,
      name,
      address: place.address,
      town: place.cities.join(", "),
      zip: place.zip ?? null,
      lat: place.lat,
      lng: place.lng,
      approx: place.precision === "town",
      regional: place.precision === "region",
      miles: miles === null ? null : Math.round(miles * 10) / 10,
      methods: place.methods,
      hours: place.hoursNote,
      phone: place.phone,
      email: place.email,
      website: place.website ?? null,
      sourceUrl: place.sourceUrl,
      checked: place.checked,
      feeNote: place.feeNote ?? null,
      notes: place.notes,
      accepts: [...picked, ...others],
      cautions: [...new Set(picked.map((id) => acc.get(id)!.caution).filter((c): c is string => !!c))],
      moreLocations: more,
      directionsUrl: directionsUrl(place),
    };
  };

  const groups = [...byOrg.values()];
  const limit = input.limit ?? 60;
  return {
    status: "ok",
    zip: where?.zip ?? "",
    town: where?.town ?? "",
    origin,
    itemIds,
    results: groups.filter((g) => !g.first.place.precision.startsWith("region")).slice(0, limit).map(toResult),
    regional: groups.filter((g) => g.first.place.precision === "region").slice(0, 12).map(toResult),
  };
}
