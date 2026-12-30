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
  // "décor" reads as "decor". Other alphabets are kept, so a search in another
  // language counts as words we don't know, not as an empty search.
  let w = word.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[’']/g, "").replace(/[^\p{L}\p{N}-]/gu, "").replace(/^-+|-+$/g, "");
  if (w === "clothes" || w === "clothing") return "cloth";
  if (w === "children" || w === "childrens" || w === "kid") return "kids";
  if (w.endsWith("ies") && w.length > 4) w = w.slice(0, -3) + "y";
  else if (/(ss|sh|ch|x|zz)es$/.test(w)) w = w.slice(0, -2); // dresses, dishes, couches, boxes
  else if (w.endsWith("s") && !w.endsWith("ss") && w.length > 3) w = w.slice(0, -1);
  return w;
}

const SPLIT = /[\s,;/&+]+/;
// "Box" and "bag" are dropped as containers, but these are things of their own.
const pieces = (text: string) =>
  text
    .replace(/\bbox[ -]springs?\b/gi, "boxspring")
    .replace(/\blaptop[ -]bags?\b/gi, "laptopbag")
    .replace(/\bsecond[ -]hand\b/gi, "secondhand")
    .replace(/\bpre[ -](owned|loved)\b/gi, "pre$1")
    .split(SPLIT);

export function tokens(text: string) {
  return pieces(text).map(norm).filter((w) => w && !STOP.has(w) && !/^\d+$/.test(w));
}

const phraseKey = (text: string) => tokens(text).join(" ");
const BROAD = new Map(
  CATEGORIES.map((c) => [c.slug, new Set([c.name, ...(BROAD_ALIASES[c.slug] ?? [])].map(phraseKey))]),
);

// Every phrase that names a category, by its normalized words. One phrase can
// belong to several ("towel" is linens and pet supplies).
const PHRASES = new Map<string, string[]>();
for (const c of CATEGORIES) {
  for (const key of new Set([c.name, ...c.aliases].map(phraseKey))) {
    if (key) PHRASES.set(key, [...(PHRASES.get(key) ?? []), c.slug]);
  }
}
const LONGEST = Math.max(...[...PHRASES.keys()].map((k) => k.split(" ").length));

const words = (text: string) => new Set(text.split(/\s+/).map(norm));

// Words that describe an item, or just come along in a sentence. They don't
// change what the item is, so they're no reason to ask the AI.
const DESCRIBES = words(`
  mini frozen soda kit mat small medium large big little tiny huge giant tall short long wide size xs xl xxl
  men mens women womens boy boys girl girls kid kids baby infant toddler newborn adult teen child
  black white red blue green pink purple yellow brown gray grey beige orange gold silver
  wooden metal plastic leather wool cotton denim velvet silk fleece fur puffer down
  vintage antique modern clean good great nice excellent condition working gently barely lightly
  unwanted extra spare dining kitchen living room bedroom bathroom office outdoor patio indoor
  queen king twin full double single electric folding pair set stack pile couple several many
  stuff things items gear equipment donation donations donating please where can could give giving away get getting rid want need
  that this these those it is are on at from our your his her their me we you or plus near do what how take takes who
  winter summer torn stained stain stains ripped rips tears worn out broken cracked damaged holes unopened unused unworn sealed tags
  like like-new barely hardly rarely lightly slightly well loved once twice never been no not without secondhand preowned preloved`);

// Words that often come before the thing itself: a coat rack is not a coat and
// a toy car is not a car. When a known item follows, that item is the one
// meant; when an unknown word follows, we don't know the item.
const MODIFIES = words(`
  art bed boat book car cat coat coffee computer desk dog dress food glass hat jacket lamp laptop paint phone
  record shoe sink table tablet tea tie tool toy truck tv van vehicle watch wine wood`);

// Look like something we know, but nobody listed takes them.
const NOWHERE = new Set(["breast milk", "car battery", "car part", "car tire", "wood stain"]);

type Word = { raw: string; key: string; at: number };
type Hit = { start: number; end: number; key: string; slugs: string[] };

function wordsOf(text: string): Word[] {
  return pieces(text)
    .map((raw, at) => ({ raw, key: norm(raw), at }))
    .filter((w) => w.key && !STOP.has(w.key) && !/^\d+$/.test(w.key));
}

/** The items a piece of text names, left to right, longest phrases first. */
function readItems(ws: Word[]): { hits: Hit[]; unknown: string[] } {
  const taken = new Array<boolean>(ws.length).fill(false);
  let hits: Hit[] = [];
  for (let len = Math.min(LONGEST, ws.length); len > 0; len--) {
    for (let start = ws.length - len; start >= 0; start--) {
      if (taken.slice(start, start + len).some(Boolean)) continue;
      const key = ws.slice(start, start + len).map((w) => w.key).join(" ");
      const slugs = NOWHERE.has(key) ? [] : PHRASES.get(key);
      if (!slugs) continue;
      hits.push({ start, end: start + len, key, slugs });
      taken.fill(true, start, start + len);
    }
  }
  hits.sort((a, b) => a.start - b.start);
  const unknown = new Set(ws.filter((w, i) => !taken[i] && !DESCRIBES.has(w.key)).map((w) => w.key));
  hits = hits.filter((h) => {
    if (!h.slugs.length) {
      unknown.add(h.key.split(" ")[0]);
      return false;
    }
    const next = ws[h.end];
    // "Books, toys" and "books and toys" are two things; "book shelf" is one.
    if (h.end - h.start > 1 || !next || next.at !== ws[h.start].at + 1) return true;
    return !(MODIFIES.has(h.key) && !/s$/i.test(ws[h.start].raw) && (taken[h.end] || unknown.has(next.key)));
  });
  return { hits, unknown: [...unknown] };
}

/**
 * The separate things in a search: "couch, crib", "couch and a winter coat".
 * Each is searched on its own, so one item never hides another.
 */
export function splitItems(typed: string): string[] {
  const query = withoutDeniedFlaws(typed);
  if (PHRASES.has(phraseKey(query))) return [query.trim()];
  return query
    .split(/[,;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .flatMap((part) => {
      const ws = wordsOf(part);
      const { hits } = readItems(ws);
      if (hits.length < 2) return [part];
      return hits.map((h, i) => {
        const from = i === 0 ? 0 : hits[i - 1].end;
        const to = i === hits.length - 1 ? ws.length : h.end;
        return ws.slice(from, to).map((w) => w.raw).join(" ");
      });
    });
}

/** Words the keyword search can't place ("standwithus", "merch"): a cue to ask the AI. */
export function unknownWords(typed: string) {
  const query = withoutDeniedFlaws(typed);
  if (PHRASES.has(phraseKey(query))) return [];
  return [...new Set(query.split(/[,;\n]+/).flatMap((p) => readItems(wordsOf(p)).unknown))];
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
  /** Things in the query we have no category for ("a dragon" in "couch, a dragon"). */
  missed: string[];
};

// Several items ("couch, crib, bike", from picking more than one example on
// the front page) match each item on its own, then combine.
export function matchCategories(query: string): Match {
  const parts = splitItems(query);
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
    missed: all.flatMap((m) => m.missed),
  };
}

function matchOne(typed: string): Match {
  const query = withoutDeniedFlaws(typed);
  if (!query.trim()) return { direct: [], expanded: null, phrases: [], broad: false, missed: [] };
  // "Bags" alone is a thing to give, though "bags of clothes" is about the clothes.
  const whole = /^\s*bags?\s*$/i.test(query) ? undefined : PHRASES.get(phraseKey(query));
  const hits: { key: string; slugs: string[] }[] = /^\s*bags?\s*$/i.test(query)
    ? [{ key: phraseKey("purses"), slugs: ["bags"] }]
    : whole
      ? [{ key: phraseKey(query), slugs: whole }]
      : readItems(wordsOf(query)).hits;
  const direct = [...new Set(hits.flatMap((h) => h.slugs))];
  // Something was typed but nothing recognized: an empty set, which no place matches.
  const expanded = new Set(direct.flatMap((s) => [s, ...ancestors(s), ...descendants(s)]));
  return {
    direct,
    expanded,
    phrases: [...new Set(hits.map((h) => h.key))],
    broad: hits.length > 0 && hits.every((h) => h.slugs.every((s) => BROAD.get(s)?.has(h.key))),
    missed: direct.length ? [] : [query.trim()],
  };
}

// A place that names kitchen tables takes tables, and one that names beds takes
// bunk beds. Only within a category: a bathing suit is not a suit.
const alike = new Map<string, boolean>();
function sameKind(a: string, b: string) {
  if (a === b) return true;
  const key = `${a}|${b}`;
  let same = alike.get(key);
  if (same === undefined) {
    const inB = PHRASES.get(b) ?? [];
    same = (a.endsWith(` ${b}`) || b.endsWith(` ${a}`)) && (PHRASES.get(a) ?? []).some((s) => inB.includes(s));
    alike.set(key, same);
  }
  return same;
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
  if (m.direct.some(has) && m.phrases.some((p) => loc.named?.some((n) => sameKind(n, p)))) return { match: true, exact: true };
  const up = new Set(m.direct.flatMap((d) => [d, ...ancestors(d)]));
  const refused = loc.refuses?.find((c) => up.has(c));
  if (refused) return { match: false, refused };
  if (loc.general.some((c) => up.has(c))) return { match: true, exact: m.direct.some((d) => loc.general!.includes(d)) };
  if (m.direct.flatMap(descendants).some(has)) return { match: true };
  const partial = m.broad ? m.direct.find(has) : undefined;
  if (partial) return { match: true, partial };
  return { match: false };
}

// ---------- condition ----------

const FLAW = String.raw`(?:torn|tears?|ripped|rips?|stained|stains?|holes?|broken|cracked|cracks?|damaged?|worn(?:[ -]out)?)`;
// "no holes", "not broken", "no rips, stains or holes". The list only runs on
// when "or" closes it: in "couch not broken, torn towels" the towels are torn.
const DENIED_FLAW = new RegExp(
  String.raw`\b(?:no|not|without|(?:is|are|was|were|has|have|does|do)n[’']?t(?: have)?)\s+(?:(?:any|a|at all|really|visible|big|small)\s+)*${FLAW}(?:(?:\s*,\s*${FLAW})*\s*,?\s*(?:or|nor)\s+(?:any\s+)?${FLAW})?(?![\w-])`,
  "gi",
);

/** The search without the flaws it says the item doesn't have: "shirt with no holes" is about a shirt. */
export function withoutDeniedFlaws(text: string) {
  const rest = text.replace(DENIED_FLAW, " ");
  return rest === text || !/[\p{L}\p{N}]/u.test(rest) ? text : rest.replace(/\s+/g, " ").trim();
}

// Words that look like a condition but belong to a name or a thing.
const NOT_A_CONDITION =
  /\bnew (?:balance|york(?:er)?|england|era|testament|jersey|hampshire)\b|\b(?:donut|doughnut|bullet) holes?\b|\bhole[ -]punch(?:e[sd]|ers?)?\b|\bwood stains?\b|\bstain[ -]removers?\b|\bstained[ -]glass\b|\bbroken[ -]in\b|\bused to\b|\bnot (?:brand )?new\b/g;

/** What a search says about the item's condition. The order matters: "gently worn" is not "worn". */
export function guessCondition(query: string): Condition | null {
  const q = query.toLowerCase().replace(/[’']/g, "'").replace(NOT_A_CONDITION, " ");
  if (/\blike[ -]new\b|\b(barely|hardly|rarely)( been)? (worn|used)\b|\b(worn|used)( only| just)? (once|twice)\b/.test(q)) return "like_new";
  if (/\b(never|not)( been)? (used|opened)\b|\bnever( been)? worn\b|\bunworn\b/.test(q)) return "new";
  if (/\b(gently|lightly|slightly|well)[ -](worn|used|loved)\b/.test(q)) return "used";
  // Not withoutDeniedFlaws(): when the flaw is all that was typed ("no holes"), it still isn't there.
  const said = q.replace(DENIED_FLAW, " ");
  if (/\b(torn|ripped|stained|stains?|holes?|broken|cracked|damaged|worn)\b/.test(said)) return "worn";
  if (/\b(new|unopened|unused|sealed|tags on)\b/.test(said)) return "new";
  if (/\b(used|second[ -]?hand|pre[ -]?(owned|loved))\b/.test(said)) return "used";
  return null;
}

// Does one of this place's "won't accept" rules cover what the user typed?
// hard: the place won't take it. soft: it depends on condition, which we don't know yet.
const ruleWords = new Map<string, string[]>();
function wordsInRule(rule: string) {
  let w = ruleWords.get(rule);
  if (!w) ruleWords.set(rule, (w = tokens(rule.replace(/\b(over|~?\d+\s*yrs?)\b/g, "")).filter((x) => x !== "opened")));
  return w;
}

export function refusal(
  loc: Location,
  query: string,
  condition: Condition | null,
): { rule: string; hard: boolean } | null {
  const q = new Set(tokens(withoutDeniedFlaws(query)));
  if (!q.size) return null;
  for (const rule of loc.doesNotAccept) {
    const usedOnly = /\b(used|opened)\b/.test(rule);
    if (usedOnly && condition === "new") continue;
    const inRule = wordsInRule(rule);
    if (inRule.length && inRule.every((w) => q.has(w))) {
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
  const parts = splitItems(input.q);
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
    missed: runs.flatMap((r) => r.missed),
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
  return { nearby, regional, ruledOut, skippedForCondition, direct, condition, hasQuery: expanded !== null, understood: direct.length > 0, missed: matched.missed };
}
