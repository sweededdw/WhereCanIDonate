// ZIP centroids for the service area: everything within about 30 miles of Boston.
// src/data/zips.json is built from GeoNames (data/scripts/build_zips.py). The
// hand-written entries below give Boston and Cambridge ZIPs neighborhood names
// and win over the generated ones.
import AREA_ZIPS from "@/data/zips.json";

export type Point = { lat: number; lng: number };

const NAMED_ZIPS: Record<string, Point & { town: string }> = {
  "02108": { town: "Boston (Beacon Hill)", lat: 42.3576, lng: -71.0646 },
  "02109": { town: "Boston (North End)", lat: 42.3631, lng: -71.0537 },
  "02110": { town: "Boston (Financial District)", lat: 42.3573, lng: -71.0533 },
  "02111": { town: "Boston (Chinatown)", lat: 42.3504, lng: -71.0605 },
  "02113": { town: "Boston (North End)", lat: 42.3651, lng: -71.0555 },
  "02114": { town: "Boston (West End)", lat: 42.3611, lng: -71.0683 },
  "02115": { town: "Boston (Fenway)", lat: 42.3429, lng: -71.0926 },
  "02116": { town: "Boston (Back Bay)", lat: 42.3496, lng: -71.0764 },
  "02118": { town: "Boston (South End)", lat: 42.3383, lng: -71.0708 },
  "02119": { town: "Roxbury", lat: 42.3243, lng: -71.0850 },
  "02120": { town: "Mission Hill", lat: 42.3326, lng: -71.0960 },
  "02121": { town: "Dorchester", lat: 42.3061, lng: -71.0864 },
  "02122": { town: "Dorchester", lat: 42.2911, lng: -71.0453 },
  "02124": { town: "Dorchester", lat: 42.2856, lng: -71.0702 },
  "02125": { town: "Dorchester", lat: 42.3159, lng: -71.0590 },
  "02126": { town: "Mattapan", lat: 42.2737, lng: -71.0939 },
  "02127": { town: "South Boston", lat: 42.3348, lng: -71.0389 },
  "02128": { town: "East Boston", lat: 42.3646, lng: -71.0255 },
  "02129": { town: "Charlestown", lat: 42.3779, lng: -71.0626 },
  "02130": { town: "Jamaica Plain", lat: 42.3097, lng: -71.1150 },
  "02131": { town: "Roslindale", lat: 42.2838, lng: -71.1260 },
  "02132": { town: "West Roxbury", lat: 42.2804, lng: -71.1595 },
  "02134": { town: "Allston", lat: 42.3555, lng: -71.1326 },
  "02135": { town: "Brighton", lat: 42.3483, lng: -71.1580 },
  "02136": { town: "Hyde Park", lat: 42.2533, lng: -71.1261 },
  "02138": { town: "Cambridge (Harvard Sq)", lat: 42.3800, lng: -71.1340 },
  "02139": { town: "Cambridge (Central Sq)", lat: 42.3647, lng: -71.1042 },
  "02140": { town: "Cambridge (Porter Sq)", lat: 42.3918, lng: -71.1257 },
  "02141": { town: "Cambridge (East)", lat: 42.3703, lng: -71.0828 },
  "02142": { town: "Cambridge (Kendall)", lat: 42.3626, lng: -71.0832 },
  "02143": { town: "Somerville", lat: 42.3815, lng: -71.0977 },
  "02144": { town: "Somerville (Davis Sq)", lat: 42.3995, lng: -71.1218 },
  "02145": { town: "Somerville (Winter Hill)", lat: 42.3910, lng: -71.0897 },
  "02155": { town: "Medford", lat: 42.4234, lng: -71.1087 },
  "02445": { town: "Brookline", lat: 42.3318, lng: -71.1212 },
  "02446": { town: "Brookline", lat: 42.3434, lng: -71.1228 },
  "02458": { town: "Newton", lat: 42.3528, lng: -71.1876 },
  "02459": { town: "Newton Centre", lat: 42.3290, lng: -71.1927 },
  "02460": { town: "Newtonville", lat: 42.3517, lng: -71.2085 },
  "02472": { town: "Watertown", lat: 42.3709, lng: -71.1828 },
  "02474": { town: "Arlington", lat: 42.4205, lng: -71.1563 },
  "02476": { town: "Arlington Heights", lat: 42.4153, lng: -71.1754 },
  "02453": { town: "Waltham", lat: 42.3693, lng: -71.2379 },
  "02451": { town: "Waltham (North)", lat: 42.3982, lng: -71.2565 },
  "02169": { town: "Quincy", lat: 42.2490, lng: -71.0003 },
  "02170": { town: "Wollaston", lat: 42.2669, lng: -71.0186 },
  "02171": { town: "North Quincy", lat: 42.2853, lng: -71.0230 },
  "02148": { town: "Malden", lat: 42.4291, lng: -71.0603 },
  "02149": { town: "Everett", lat: 42.4058, lng: -71.0544 },
  "02150": { town: "Chelsea", lat: 42.3961, lng: -71.0325 },
};

export const DEFAULT_CENTER: Point = { lat: 42.3601, lng: -71.0589 };

export const ZIPS: Record<string, Point & { town: string }> = {
  ...Object.fromEntries(
    Object.entries(AREA_ZIPS as Record<string, Point & { town: string }>).map(([zip, z]) => [
      zip,
      { town: z.town, lat: z.lat, lng: z.lng },
    ]),
  ),
  ...NAMED_ZIPS,
};

const townKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/,?\s*(ma|mass|massachusetts)\.?$/, "")
    .replace(/[^a-z ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Town name -> its most central ZIP, so "Wellesley" or "newton, ma" works in
// the ZIP box. A town with several ZIPs uses the one nearest their middle.
const TOWN_ZIP: Map<string, string> = (() => {
  // PO-box ZIPs (marked "po") still work when typed, but a town name should
  // land on a ZIP people live in.
  const area = AREA_ZIPS as Record<string, { po?: boolean }>;
  const byTown = new Map<string, string[]>();
  for (const [zip, z] of Object.entries(ZIPS)) {
    if (area[zip]?.po) continue;
    const k = townKey(z.town);
    if (k) byTown.set(k, [...(byTown.get(k) ?? []), zip]);
  }
  const out = new Map<string, string>();
  for (const [k, zips] of byTown) {
    const mid = {
      lat: zips.reduce((n, z) => n + ZIPS[z].lat, 0) / zips.length,
      lng: zips.reduce((n, z) => n + ZIPS[z].lng, 0) / zips.length,
    };
    out.set(k, zips.reduce((a, b) => (milesBetween(ZIPS[a], mid) <= milesBetween(ZIPS[b], mid) ? a : b)));
  }
  return out;
})();

/** Town names the ZIP box understands, for suggestions. */
export const TOWN_NAMES = [...new Set(Object.values(ZIPS).map((z) => z.town.replace(/\s*\(.*\)$/, "")))].sort();

export function lookupZip(raw: string | null | undefined) {
  if (!raw) return null;
  // Accept messy input: "02139-1234", " 2139", "Cambridge 02139", or a town
  // name such as "Wellesley" or "newton, ma".
  const digits = raw.replace(/\D/g, "");
  if (digits.length >= 4) {
    const zip = digits.length === 4 ? "0" + digits : digits.slice(0, 5);
    const hit = ZIPS[zip];
    return hit ? { zip, ...hit } : null;
  }
  const key = townKey(raw);
  if (key.length < 3) return null;
  let zip = TOWN_ZIP.get(key);
  if (!zip) {
    // The start of a name: "welles" -> Wellesley (over Wellesley Hills),
    // as long as one match is the start of all the others.
    const starts = [...TOWN_ZIP.keys()].filter((k) => k.startsWith(key)).sort((a, b) => a.length - b.length);
    if (starts.length && starts.every((k) => k.startsWith(starts[0]))) zip = TOWN_ZIP.get(starts[0]);
  }
  return zip ? { zip, ...ZIPS[zip] } : null;
}

// Towns that are also everyday words or names: "summer reading" is not a place.
// These count only after "in", "near" and the like.
const ALSO_A_WORD = new Set(["reading", "lincoln", "harvard", "franklin", "sharon", "dover", "norfolk", "stow", "hull", "milton", "stoneham", "salem"]);

/**
 * Pulls a place off the end of what someone typed in the item box: "car in
 * brookline" -> "car" near 02446. The text comes back unchanged when it names
 * no place we cover.
 */
export function splitPlace(text: string): { q: string; zip: string | null } {
  const typed = text.trim().replace(/[\s,]+(near|around|by) me$/i, "").replace(/[.?!]+$/, "");
  const parts = typed.replace(/,?\s+(ma|mass|massachusetts)\.?(?=$|\s+\d{5}$)/i, "").split(/[\s,]+/).filter(Boolean);
  for (let n = Math.min(3, parts.length); n > 0; n--) {
    const name = parts.slice(-n).join(" ");
    let zip: string | null | undefined;
    if (/^\d{5}(-\d{4})?$/.test(name)) zip = ZIPS[name.slice(0, 5)] ? name.slice(0, 5) : null;
    else if (!/\d/.test(name)) zip = TOWN_ZIP.get(townKey(name));
    if (!zip) continue;
    // Keep the commas in what's left: they separate items.
    const before = typed.slice(0, typed.toLowerCase().lastIndexOf(parts[parts.length - n].toLowerCase())).replace(/[\s,]+$/, "");
    const led = before.match(/(^|[\s,])(in|near|around|by|at|from|close to|outside)$/i);
    if (!led && ALSO_A_WORD.has(townKey(name))) continue;
    const q = (led ? before.slice(0, led.index) : before).replace(/[\s,]+$/, "");
    // "couch in Cambridge 02139": the town goes too.
    return { q: n === 1 && /^\d/.test(name) && q ? splitPlace(q).q : q, zip };
  }
  return { q: typed || text.trim(), zip: null };
}

/**
 * Is this a ZIP (5 digits, or ZIP+4) or town name we cover? "outside" means a
 * well-formed ZIP we don't have: a real ZIP outside Greater Boston.
 */
export function zipStatus(raw: string): "ok" | "invalid" | "outside" {
  const value = raw.trim();
  if (!value) return "invalid";
  if (lookupZip(value)) return "ok";
  return /^\d{5}(-\d{4})?$/.test(value) ? "outside" : "invalid";
}

/**
 * The residential ZIP nearest a point, for "use my location". Runs on the
 * device: the point itself is never sent anywhere or kept.
 */
export function nearestZip(p: Point) {
  const area = AREA_ZIPS as Record<string, { po?: boolean }>;
  let best: string | null = null;
  let bestMiles = Infinity;
  for (const [zip, z] of Object.entries(ZIPS)) {
    if (area[zip]?.po) continue;
    const d = milesBetween(p, z);
    if (d < bestMiles) { bestMiles = d; best = zip; }
  }
  return best ? { zip: best, miles: bestMiles, ...ZIPS[best] } : null;
}

export function milesBetween(a: Point, b: Point) {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Towns used for SEO pages: /donate/[category]/[town]
export const TOWNS: { slug: string; name: string; center: Point }[] = [
  { slug: "boston", name: "Boston", center: { lat: 42.3601, lng: -71.0589 } },
  { slug: "cambridge", name: "Cambridge", center: { lat: 42.3736, lng: -71.1097 } },
  { slug: "somerville", name: "Somerville", center: { lat: 42.3876, lng: -71.0995 } },
  { slug: "brookline", name: "Brookline", center: { lat: 42.3318, lng: -71.1212 } },
  { slug: "quincy", name: "Quincy", center: { lat: 42.2529, lng: -71.0023 } },
  { slug: "newton", name: "Newton", center: { lat: 42.337, lng: -71.2092 } },
  // Towns in the 30-mile ring with enough places for a page; centered on
  // each town's main ZIP.
  ...["Framingham", "Natick", "Wellesley", "Needham", "Lexington", "Salem", "Beverly", "Lynn", "Lowell", "Hingham", "Brockton"].map(
    (name) => {
      const z = lookupZip(name)!;
      return { slug: name.toLowerCase(), name, center: { lat: z.lat, lng: z.lng } };
    },
  ),
];
