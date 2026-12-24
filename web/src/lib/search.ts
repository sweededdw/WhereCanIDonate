import raw from "@/data/locations.json";
import { BROAD_ALIASES, CATEGORIES, ancestors, categoryName, descendants } from "./categories";
import { milesBetween, type Point } from "./places";

export type Condition = "new" | "like_new" | "used" | "worn";
export type Method =
  | "drop_off" | "bin" | "appointment" | "free_pickup" | "paid_pickup" | "mail" | "drive" | "fridge";

export type Location = {
  id: string;
  orgName: string;
  orgType: string;
  name: string;
  address: string | null;
  cities: string[];
  categories: string[];
  doesNotAccept: string[];
  minCondition: Condition;
  methods: Method[];
  phone: string | null;
  email: string | null;
  season: { from: string; to: string } | null;
  notes: string | null;
  verified: boolean;
  lastVerified: string | null;
  lat: number;
  lng: number;
  precision: "address" | "town" | "region";
  hours: { day: number; opens: string; closes: string }[];
  hoursNote: string | null;
  // Set by scripts/import-research.ts. More detail per organization is in data/orgs.json.
  orgId?: string;
  zip?: string | null;
  website?: string | null;
  /** What the organization says about cost, in its own terms ("Drop-off free. Pickup $50-$150"). */
  feeNote?: string | null;
  /** Categories taken across the board: any ordinary item in it, or in a category under it. */
  general?: string[];
  /** Specific items the place names, as normalized alias phrases ("winter coat", "desk"). */
  named?: string[];
  /** Categories the place refuses outright. */
  refuses?: string[];
};

export const LOCATIONS = raw as Location[];
export const LOCATION_BY_ID = new Map(LOCATIONS.map((l) => [l.id, l]));

export const CONDITIONS: { value: Condition; label: string; hint: string }[] = [
  { value: "new", label: "New", hint: "Tags on or unopened" },
  { value: "like_new", label: "Like new", hint: "No stains, no wear" },
  { value: "used", label: "Used", hint: "Clean, works, some wear" },
  { value: "worn", label: "Worn out", hint: "Torn, stained, broken" },
];
const QUALITY: Record<Condition, number> = { worn: 0, used: 1, like_new: 2, new: 3 };

export const METHODS: { value: Method; label: string }[] = [
  { value: "drop_off", label: "Drop-off" },
  { value: "bin", label: "Donation bin" },
  { value: "appointment", label: "By appointment" },
  { value: "free_pickup", label: "Free pickup" },
  { value: "paid_pickup", label: "Paid pickup" },
  { value: "mail", label: "Mail-in" },
  { value: "drive", label: "Drives" },
  { value: "fridge", label: "Community fridge" },
];
export const METHOD_LABEL = Object.fromEntries(METHODS.map((m) => [m.value, m.label])) as Record<Method, string>;
export const CONDITION_LABEL = Object.fromEntries(CONDITIONS.map((c) => [c.value, c.label])) as Record<Condition, string>;

export const ORG_TYPE_LABEL: Record<string, string> = {
  nonprofit: "Nonprofit",
  government: "City program",
  "mutual-aid": "Mutual aid",
  "nonprofit-partnership": "Nonprofit drive",
  for_profit: "For-profit service",
};

// ---------- text matching ----------

const STOP = new Set(["a", "an", "the", "of", "my", "some", "old", "bag", "bags", "box", "boxes", "bunch", "few", "lot", "lots", "i", "have", "to", "donate", "and", "for", "with", "in", "used", "new", "gently"]);

function norm(word: string) {
  let w = word.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9-]/g, "");
  if (w === "clothes" || w === "clothing") return "cloth";
  if (w === "children" || w === "childrens" || w === "kid") return "kids";
  if (w.endsWith("ies") && w.length > 4) w = w.slice(0, -3) + "y";
  else if (/(ss|sh|ch|x|zz)es$/.test(w)) w = w.slice(0, -2); // dresses, dishes, couches, boxes
  else if (w.endsWith("s") && !w.endsWith("ss") && w.length > 3) w = w.slice(0, -1);
  return w;
}

export function tokens(text: string) {
  return text.split(/[\s,/]+/).map(norm).filter((w) => w && !STOP.has(w) && !/^\d+$/.test(w));
}

function phraseIn(phrase: string[], hay: string[]) {
  if (!phrase.length) return false;
  for (let i = 0; i + phrase.length <= hay.length; i++) {
    if (phrase.every((p, j) => hay[i + j] === p)) return true;
  }
  return false;
}

const phraseKey = (text: string) => tokens(text).join(" ");
const BROAD = new Map(
  CATEGORIES.map((c) => [c.slug, new Set([c.name, ...(BROAD_ALIASES[c.slug] ?? [])].map(phraseKey))]),
);

// Every word the keyword search has a meaning for: category names and aliases,
// plus the condition words guessCondition reads.
const KNOWN = new Set(
  [
    ...CATEGORIES.flatMap((c) => [c.name, ...c.aliases]),
    ...Object.values(BROAD_ALIASES).flat(),
    "torn stained ripped worn out broken holes unopened unused sealed tags on",
  ].flatMap(tokens),
);

/** Words the keyword search can't place ("standwithus", "merch"): a cue to ask the AI. */
export function unknownWords(query: string) {
  return tokens(query).filter((w) => !KNOWN.has(w));
}

export type Match = {
  /** Categories the query names. */
  direct: string[];
  /** Those categories plus everything above and below them. null when there is no query. */
  expanded: Set<string> | null;
  /** The alias phrases that matched, normalized ("winter coat"). */
  phrases: string[];
  /** True when the query names a whole category ("furniture"), not one item in it ("couch"). */
  broad: boolean;
};

// Several items separated by commas ("couch, crib, bike", from picking more
// than one example on the front page) match each item on its own, then combine,
// so the most specific phrase in one item doesn't knock out the others.
export function matchCategories(query: string): Match {
  const parts = query.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return matchOne(query);
  const all = parts.map(matchOne);
  const direct = [...new Set(all.flatMap((m) => m.direct))];
  const hit = all.filter((m) => m.expanded);
  const expanded = hit.length ? new Set(hit.flatMap((m) => [...m.expanded!])) : null;
  return {
    direct,
    expanded,
    phrases: [...new Set(all.flatMap((m) => m.phrases))],
    broad: hit.length > 0 && hit.every((m) => m.broad),
  };
}

function matchOne(query: string): Match {
  const q = tokens(query);
  if (!q.length) return { direct: [], expanded: null, phrases: [], broad: false };
  const scored: { slug: string; len: number; phrase: string }[] = [];
  for (const c of CATEGORIES) {
    let best = 0;
    let phrase = "";
    for (const a of [c.name, ...c.aliases]) {
      const t = tokens(a);
      if (t.length > best && phraseIn(t, q)) { best = t.length; phrase = t.join(" "); }
    }
    if (best) scored.push({ slug: c.slug, len: best, phrase });
  }
  // Prefer the most specific phrase: "winter coat" beats "coat" beats nothing.
  const top = Math.max(0, ...scored.map((s) => s.len));
  const hits = scored.filter((s) => s.len === top);
  const direct = hits.map((s) => s.slug);
  const expanded = new Set<string>();
  for (const s of direct) {
    expanded.add(s);
    ancestors(s).forEach((a) => expanded.add(a));
    descendants(s).forEach((d) => expanded.add(d));
  }
  return {
    direct,
    expanded,
    phrases: [...new Set(hits.map((h) => h.phrase))],
    broad: hits.length > 0 && hits.every((h) => BROAD.get(h.slug)?.has(h.phrase)),
  };
}

/**
 * Does this place take what the query names? A category tag alone is not enough:
 * a sailing center that wants office desks is tagged "furniture" but should not
 * come up for "couch". So a place matches when
 *   - it names the item itself, or
 *   - it takes the item's category (or a category above it) across the board, or
 *   - the query is broader than the place ("clothes" finds a coat drive), or
 *   - the query names a whole category and the place takes part of it (with a caution).
 * A place that refuses the category outright is ruled out unless it names the item.
 */
export function categoryMatch(
  loc: Location,
  m: Match,
): { match: boolean; refused?: string; partial?: string; exact?: boolean } {
  if (!m.expanded) return { match: true };
  // Rows without the research fields fall back to plain category overlap.
  if (!loc.general) return { match: loc.categories.some((c) => m.expanded!.has(c)), exact: m.direct.some((d) => loc.categories.includes(d)) };
  const has = (slug: string) => loc.categories.includes(slug);
  if (m.direct.some(has) && m.phrases.some((p) => loc.named?.includes(p))) return { match: true, exact: true };
  const up = new Set(m.direct.flatMap((d) => [d, ...ancestors(d)]));
  const refused = loc.refuses?.find((c) => up.has(c));
  if (refused) return { match: false, refused };
  if (loc.general.some((c) => up.has(c))) return { match: true, exact: m.direct.some((d) => loc.general!.includes(d)) };
  if (m.direct.flatMap(descendants).some(has)) return { match: true };
  const partial = m.broad ? m.direct.find(has) : undefined;
  if (partial) return { match: true, partial };
  return { match: false };
}

export function guessCondition(query: string): Condition | null {
  const q = query.toLowerCase();
  if (/\b(torn|stained|ripped|worn[- ]?out|broken|holes?)\b/.test(q)) return "worn";
  if (/\b(new|unopened|unused|sealed|tags on)\b/.test(q)) return "new";
  return null;
}

// Does one of this place's "won't accept" rules cover what the user typed?
// hard: the place won't take it. soft: it depends on condition, which we don't know yet.
export function refusal(
  loc: Location,
  query: string,
  condition: Condition | null,
): { rule: string; hard: boolean } | null {
  const q = new Set(tokens(query));
  if (!q.size) return null;
  for (const rule of loc.doesNotAccept) {
    const usedOnly = /\b(used|opened)\b/.test(rule);
    if (usedOnly && condition === "new") continue;
    const words = tokens(rule.replace(/\b(over|~?\d+\s*yrs?)\b/g, "")).filter((w) => w !== "opened");
    if (words.length && words.every((w) => q.has(w))) {
      return { rule, hard: !usedOnly || condition !== null };
    }
  }
  return null;
}

// ---------- hours and seasons ----------

export function openStatus(loc: Location, now: Date) {
  if (!loc.hours.length) return { state: "unknown" as const, label: "Hours not confirmed" };
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const today = loc.hours.find((h) => h.day === day);
  if (today && mins >= toMin(today.opens) && mins < toMin(today.closes)) {
    return { state: "open" as const, label: `Open until ${fmtTime(today.closes)}` };
  }
  for (let i = 0; i < 7; i++) {
    const d = (day + i) % 7;
    const h = loc.hours.find((x) => x.day === d);
    if (h && (i > 0 || mins < toMin(h.opens))) {
      return { state: "closed" as const, label: `Opens ${i === 0 ? "today" : i === 1 ? "tomorrow" : DAYS[d]} ${fmtTime(h.opens)}` };
    }
  }
  return { state: "closed" as const, label: "Closed" };
}

export const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function fmtTime(t: string) {
  const h = Number(t.slice(0, 2));
  const m = t.slice(3);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 || 12;
  return m === "00" ? `${h12}${suffix}` : `${h12}:${m}${suffix}`;
}

export function seasonStatus(loc: Location, now: Date) {
  if (!loc.season) return null;
  const from = new Date(loc.season.from + "T00:00:00");
  const to = new Date(loc.season.to + "T23:59:59");
  const daysLeft = Math.ceil((to.getTime() - now.getTime()) / 86_400_000);
  if (now < from) return { active: false, label: `Starts ${fmtDate(loc.season.from)}` };
  if (now > to) return { active: false, label: `Ended ${fmtDate(loc.season.to)}` };
  return { active: true, label: `Ends ${fmtDate(loc.season.to)} · ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`, daysLeft };
}

export function fmtDate(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// ---------- the search ----------

export type SearchInput = {
  q: string;
  origin: Point | null;
  condition: Condition | null;
  methods: Method[];
  openNow: boolean;
  now: Date | null;
};

export type Result = {
  loc: Location;
  miles: number | null;
  caution: string | null;
  /** Takes exactly what was searched for (names the item, or takes its whole subcategory), not only the wider category. */
  exact?: boolean;
};

// Nearest first, but a place that takes exactly this item counts as half as far,
// so a hockey-gear charity 3 miles away comes before a thrift store 2 miles away.
// Places without a distance sort as 99 miles.
const rankMiles = (r: Result) => (r.miles ?? 99) * (r.exact ? 0.5 : 1);
const byRank = (a: Result, b: Result) => rankMiles(a) - rankMiles(b) || a.loc.orgName.localeCompare(b.loc.orgName);
const byName = (a: Result, b: Result) => Number(!!b.exact) - Number(!!a.exact) || a.loc.orgName.localeCompare(b.loc.orgName);

export function search(input: SearchInput): ReturnType<typeof searchOne> {
  // A list ("couch, crib") is one search per item, merged: a place shows up if it
  // takes any of them, and one item's "won't take" rule doesn't hide a place
  // that takes another.
  const parts = input.q.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return searchOne(input);
  const runs = parts.map((q) => searchOne({ ...input, q, condition: input.condition ?? guessCondition(input.q) }));
  const merge = (lists: Result[][]) => {
    const byId = new Map<string, Result>();
    for (const r of lists.flat()) {
      const prev = byId.get(r.loc.id);
      // Keep the cleanest version: no caution beats a caution, then an exact fit beats a loose one.
      if (!prev || (prev.caution && !r.caution) || (!!prev.caution === !!r.caution && r.exact && !prev.exact)) byId.set(r.loc.id, r);
    }
    return [...byId.values()];
  };
  const nearby = merge(runs.map((r) => r.nearby)).sort(byRank);
  const regional = merge(runs.map((r) => r.regional)).sort(byName);
  const shown = new Set([...nearby, ...regional].map((r) => r.loc.id));
  const ruledOutById = new Map(runs.flatMap((r) => r.ruledOut).filter((o) => !shown.has(o.loc.id)).map((o) => [o.loc.id, o]));
  return {
    nearby,
    regional,
    ruledOut: [...ruledOutById.values()],
    skippedForCondition: Math.max(...runs.map((r) => r.skippedForCondition)),
    direct: [...new Set(runs.flatMap((r) => r.direct))],
    condition: runs[0].condition,
    hasQuery: runs.some((r) => r.hasQuery),
    understood: runs.some((r) => r.understood),
  };
}

function searchOne(input: SearchInput) {
  const matched = matchCategories(input.q);
  const { expanded, direct } = matched;
  const condition = input.condition ?? guessCondition(input.q);
  const nearby: Result[] = [];
  const regional: Result[] = [];
  const ruledOut: { loc: Location; reason: string }[] = [];
  let skippedForCondition = 0;

  for (const loc of LOCATIONS) {
    let caution: string | null = null;
    let exact = false;
    if (expanded) {
      const r = refusal(loc, input.q, condition);
      if (r?.hard) { ruledOut.push({ loc, reason: `Doesn't take ${r.rule}` }); continue; }
      const c = categoryMatch(loc, matched);
      if (c.refused) { ruledOut.push({ loc, reason: `Doesn't take ${categoryName(c.refused).toLowerCase()}` }); continue; }
      if (!c.match) continue;
      exact = !!c.exact;
      if (r) caution = `Doesn't take ${r.rule}`;
      else if (c.partial) caution = `Takes only some ${categoryName(c.partial).toLowerCase()}. Check their list first.`;
    }
    if (condition && QUALITY[condition] < QUALITY[loc.minCondition]) {
      if (expanded?.size) skippedForCondition++;
      continue;
    }
    if (input.methods.length && !loc.methods.some((m) => input.methods.includes(m))) continue;
    if (input.openNow && input.now && openStatus(loc, input.now).state !== "open") continue;
    if (input.now && loc.season && !seasonStatus(loc, input.now)?.active) continue;

    const miles = input.origin && loc.precision !== "region" ? milesBetween(input.origin, loc) : null;
    (loc.precision === "region" ? regional : nearby).push({ loc, miles, caution, exact });
  }

  nearby.sort(byRank);
  regional.sort(byName);
  return { nearby, regional, ruledOut, skippedForCondition, direct, condition, hasQuery: expanded !== null, understood: direct.length > 0 };
}
