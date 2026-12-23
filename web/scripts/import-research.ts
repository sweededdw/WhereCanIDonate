// Turns ../data/organizations.json (the merged, source-checked research) into
// the two files the site reads:
//   src/data/locations.json  one row per place you can go (or mail/pickup service)
//   src/data/orgs.json       the longer detail per organization, keyed by orgId
//
// Run from web/:
//   JITI_ALIAS='{"@":"'$PWD'/src"}' node_modules/.bin/jiti scripts/import-research.ts
//
// Coordinates come from ../data/geocode-cache.json (python3 data/scripts/geocode.py).
// This replaces the hand-seeded import (scripts/import-seed.mjs).

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CATEGORIES, CATEGORY_BY_SLUG, ancestors, descendants } from "../src/lib/categories";
import { tokens } from "../src/lib/search";
import { DEFAULT_CENTER, TOWNS, ZIPS, milesBetween, type Point } from "../src/lib/places";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = resolve(here, "../../data");
const outDir = resolve(here, "../src/data");

type Loc = {
  name: string | null; street_address: string | null; city: string | null; zip: string | null;
  location_type: string | null; donation_hours: string | null; notes: string | null;
  lat?: number | null; lng?: number | null;
};
type Org = {
  id: string; name: string; org_type: string | null; mission: string | null; website: string | null;
  donation_page_url: string | null; phone: string | null; email: string | null; status: string;
  verified: boolean; last_checked: string; accepts: string[]; does_not_accept: string[];
  condition_required: string | null; methods: string[]; locations: Loc[]; urgent_now?: string[];
  gift_cards_wanted?: string[]; wishlist_url?: string; who_can_donate?: string; fees?: string[];
  pickup_details?: string[]; seasonal?: string[]; notes: string[]; source_urls: string[]; slices: string[];
  routes: string[];
};

const orgs: Org[] = JSON.parse(readFileSync(resolve(dataDir, "organizations.json"), "utf8"));
// Which categories each organization belongs under, decided by reading what it
// says it takes (data/org-categories.json). Keyword matching alone put places
// under things they do not take ("coffee tables" is not food), so the keyword
// matcher below is only a fallback for organizations missing from that file.
// `named` adds items the organization takes that its wording does not spell out
// ("garden tools" covers rakes and shovels).
type Sorted = { categories: string[]; general: string[]; refuses: string[]; bins: string[] | null; named?: string[]; why?: string };
const sorted: Record<string, Sorted> = JSON.parse(readFileSync(resolve(dataDir, "org-categories.json"), "utf8"));
const geo: Record<string, { lat: number; lng: number } | null> = JSON.parse(
  readFileSync(resolve(dataDir, "geocode-cache.json"), "utf8"),
);

// Drives with confirmed dates. Search hides a place outside its season.
const SEASON: Record<string, { from: string; to: string }> = {
  "Coats for Kids & Families (Caring Partners, Inc. / Anton's Cleaners)": { from: "2026-10-05", to: "2027-01-09" },
};
// Seasonal drives that have ended, or have no dates yet for next season. Kept in
// organizations.json; left off the site until dates are posted.
const OFF_SEASON = new Set([
  "Marine Toys for Tots - Greater Boston Campaign",
  "Christmas in the City",
  "The Home for Little Wanderers - Big Wishes Gift Drive",
  "Belle of the Ball (Caring Partners, Inc. / Anton's Cleaners)",
  "Belmont High School Ski Team - Annual Ski Sale",
]);

// Disposal and neighbor-to-neighbor exchange are a different answer from "who
// takes donations". They stay in organizations.json (and orgs.json could feed a
// "nobody takes it? recycle it" section later) but are not search results yet.
const NOT_DONATION = new Set(["recycling", "recycling_or_disposal", "free_exchange"]);
// Neighbor-to-neighbor giveaway platforms: anything goes, nobody receives it.
const EXCHANGE = new Set(["Buy Nothing Project", "The Freecycle Network"]);
// Shops that buy things, and paid mail-in recycling bags. Not donations.
const SELL_OR_PAID = new Set(["Replay'd", "Brattle Book Shop", "Trashie - Take Back Bag (mail-in)", "Retold Recycling (mail-in)"]);
const CITY_DISPOSAL = /DPW|Public Works|disposal|Recycling Center|Resource Recovery|Reuse & Recycling|Zero Waste|special item/i;
// Open to one campus only.
const RESTRICTED = new Set(["Boston University - Goodwill, Not Landfill (college move-out program)"]);
// Take goods from businesses and institutions only.
const BUSINESS_ONLY = new Set([
  "The Furniture Trust", "IRN Surplus (Institution Recycling Network)", "Surplus Technology Solutions (STS)",
]);

const ORG_TYPE: Record<string, string> = {
  nonprofit: "nonprofit", government: "government", for_profit: "for_profit",
  mutual_aid: "mutual-aid", faith_community: "nonprofit",
};
const METHOD: Record<string, string> = {
  drop_off: "drop_off", bin: "bin", appointment: "appointment", free_pickup: "free_pickup",
  paid_pickup: "paid_pickup", mail: "mail", drive: "drive", event: "drive", fridge: "fridge",
  curbside: "free_pickup",
};
const CONDITION: Record<string, string> = {
  new: "new", like_new: "like_new", gently_used: "used", working: "used", any: "worn",
};
/** Research records sometimes describe condition in a sentence instead of one word. */
function minCondition(text: string | null) {
  if (!text) return "used";
  if (CONDITION[text]) return CONDITION[text];
  if (/gently used/i.test(text)) return "used";
  if (/^any/i.test(text)) return "worn";
  if (/not soiled|avoid (severely )?stained|wearable only|usable/i.test(text)) return "used";
  if (/any[ _]condition|ripped|torn|stained/i.test(text)) return "worn";
  return "used";
}
const NOT_A_DROP_OFF = /\b(no (walk-in|drop-?offs?|donations?)|not a (donation )?drop|admin(istrative)? (office )?only|mailing address only|do not (drop|bring)|does not accept (donations|drop))/i;

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const geoKey = (l: Loc) => [l.street_address, l.city, l.zip].map((x) => (x ?? "").trim().toLowerCase()).join("|");
const uniq = <T,>(xs: T[]) => [...new Set(xs)];
/** Keeps one of each page when research wrote it with and without "www.", "https" or a closing slash. */
function sameUrlOnce(urls: string[]) {
  const seen = new Set<string>();
  return urls.filter((u) => {
    const key = u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
/** Merged research repeats the same line with different capitals or a trailing period. */
function distinct(lines: string[]) {
  const seen = new Set<string>();
  return lines.filter((l) => {
    const k = l.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** "Clothing (newborn to adult medium), outerwear and footwear" -> separate phrases. */
function fragments(text: string) {
  return text
    .split(/[,;:()\/]|\band\b|\bor\b|\bincluding\b|\bsuch as\b|\be\.g\.|\bplus\b/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

const ALIASES = CATEGORIES.map((c) => ({
  slug: c.slug,
  phrases: [c.name, ...c.aliases].map((a) => ({ text: a.toLowerCase(), t: tokens(a) })).filter((p) => p.t.length),
}));
const hasPhrase = (phrase: string[], hay: string[]) =>
  hay.some((_, i) => i + phrase.length <= hay.length && phrase.every((p, j) => hay[i + j] === p));

// "Lamps" and "rugs" are aliases of the broad Household category, which also
// matches every couch search. Use a narrower "decor" category when the site has one.
const DECOR = new Set(["frames", "vases", "holiday decorations", "decor", "lamps", "lamp", "rugs", "mirrors"]);
const HAS_DECOR = CATEGORIES.some((c) => c.slug === "decor");
const PET = /\b(dogs?|cats?|pets?|animals?|kittens?|pupp(y|ies)|canine|feline)\b/i;
const NEGATED = /\b(not|no|never|cannot|can't|refused?|except|unless|only if|instead)\b/i;
const FASHION = /belt|wallet|jewel|watch|sunglass|umbrella|scar(f|ves)|hats?\b|purse|handbag|fashion|clothing/i;

/**
 * Categories for one "accepts" phrase. Free text is noisy, so this is strict:
 * the longest alias wins, it has to make up a fair share of the phrase, and a
 * few known false friends are blocked ("it can resell" is not canned food;
 * "bike accessories" are not fashion accessories; "toys for dogs" are pet supplies).
 */
function categoriesForFragment(fragment: string) {
  if (NEGATED.test(fragment)) return [];
  const q = tokens(fragment);
  if (!q.length) return [];
  let best = 0;
  const found: { slug: string; len: number; text: string }[] = [];
  for (const c of ALIASES) {
    let top: { len: number; text: string } | null = null;
    for (const p of c.phrases) {
      if (hasPhrase(p.t, q) && (!top || p.t.length > top.len)) top = { len: p.t.length, text: p.text };
    }
    if (top) { found.push({ slug: c.slug, ...top }); best = Math.max(best, top.len); }
  }
  let hits = found.filter((h) => h.len === best);
  if (q.length > 3 && best / q.length < 0.34) return []; // the alias is a passing mention
  hits = hits.filter((h) => {
    if ((h.text === "cans" || h.text === "can") && !/\bcans\b|canned/i.test(fragment)) return false;
    if (h.slug === "accessories" && h.text === "accessories" && !FASHION.test(fragment)) return false;
    return true;
  });
  let slugs = hits.map((h) => (h.slug === "household" && DECOR.has(h.text) && HAS_DECOR ? "decor" : h.slug));
  if (PET.test(fragment)) {
    const forPets = slugs.some((s) => s === "toys" || s.startsWith("food") || s === "pet-supplies");
    slugs = slugs.filter((s) => s === "linens" || s === "pet-supplies");
    if (forPets && !slugs.includes("pet-supplies")) slugs.push("pet-supplies");
  }
  return slugs;
}

function categoriesFor(accepts: string[]) {
  const found = new Set<string>();
  for (const line of accepts) {
    for (const f of fragments(line)) categoriesForFragment(f).forEach((c) => found.add(c));
  }
  return [...found];
}

// Words that can trail an item without changing what it is ("canned food donations").
const FILLER = new Set(["donation", "item", "product", "good", "supply", "equipment", "gear", "set", "cloth", "food", "book"]);
// Everything after these describes the item, it is not the item ("towels for animal bedding").
const TAIL = /\b(for|in|with|without|from|to|under|over|that|which|at|on|by|per|must|should|please|if|when|while|size|sizes)\b/i;

/**
 * The specific items an organization names, as normalized alias phrases, limited
 * to the categories it was sorted into. English puts the thing last ("coffee
 * tables", "sleeper sofas", "bike tools"), so an alias only counts at the end of
 * a phrase.
 */
function namedItems(accepts: string[], allowed: Set<string>) {
  const out = new Set<string>();
  for (const line of accepts) {
    for (const raw of fragments(line)) {
      if (NEGATED.test(raw)) continue;
      const cut = raw.search(TAIL);
      const q = tokens(cut >= 0 ? raw.slice(0, cut) : raw);
      if (!q.length) continue;
      let best = 0;
      const hits: { len: number; key: string }[] = [];
      for (const c of ALIASES) {
        if (!allowed.has(c.slug)) continue;
        for (const p of c.phrases) {
          for (let i = 0; i + p.t.length <= q.length; i++) {
            if (!p.t.every((w, j) => q[i + j] === w)) continue;
            if (!q.slice(i + p.t.length).every((w) => FILLER.has(w))) continue;
            hits.push({ len: p.t.length, key: p.t.join(" ") });
            best = Math.max(best, p.t.length);
          }
        }
      }
      hits.filter((h) => h.len === best).forEach((h) => out.add(h.key));
    }
  }
  return [...out].sort();
}

const valid = (slugs: string[] | null | undefined) => uniq((slugs ?? []).filter((x) => CATEGORY_BY_SLUG.has(x)));
/** A category counts as taken across the board if it, or a category above it, is. */
const underGeneral = (slug: string, general: string[]) => general.includes(slug) || ancestors(slug).some((a) => general.includes(a));

/** Short refusal rules the search can match word-for-word; long sentences stay whole. */
function refusalRules(lines: string[]) {
  const out: string[] = [];
  for (const line of lines) {
    if (/\b(except|other than|unless|beyond|but)\b/i.test(line)) { out.push(line); continue; }
    const parts = line
      .split(/[,;()]|\bor\b|\band\b/i)
      .map((s) => s.trim().replace(/^(no|any|all)\s+/i, ""))
      .filter(Boolean);
    if (parts.length > 1 && parts.every((p) => p.split(/\s+/).length <= 4)) out.push(...parts);
    else out.push(line);
  }
  return uniq(out);
}

const townIndex = new Map<string, Point>();
for (const t of TOWNS) townIndex.set(t.name.toLowerCase(), t.center);
for (const z of Object.values(ZIPS)) {
  const name = z.town.replace(/^Boston \((.*)\)$/, "$1").toLowerCase();
  if (!townIndex.has(name)) townIndex.set(name, { lat: z.lat, lng: z.lng });
}

function place(l: Loc): { lat: number; lng: number; precision: "address" | "town" | "region" } {
  const g = l.lat && l.lng ? { lat: l.lat, lng: l.lng } : geo[geoKey(l)];
  if (g) {
    if (milesBetween(DEFAULT_CENTER, g) > 45) return { ...DEFAULT_CENTER, precision: "region" };
    return { lat: g.lat, lng: g.lng, precision: "address" };
  }
  const zip = (l.zip ?? "").slice(0, 5);
  if (ZIPS[zip]) return { lat: ZIPS[zip].lat, lng: ZIPS[zip].lng, precision: "town" };
  const city = (l.city ?? "").split("(")[0].trim().toLowerCase();
  const t = townIndex.get(city);
  if (t) return { ...t, precision: "town" };
  return { ...DEFAULT_CENTER, precision: "region" };
}

const locations: Record<string, unknown>[] = [];
const details: Record<string, unknown> = {};
const seen = new Set<string>();
const skipped = { notConfirmed: 0, notActive: 0, offSeason: 0, notDonation: [] as string[], noCategory: [] as string[], noMethod: [] as string[], unsorted: [] as string[] };

for (const o of orgs) {
  // Only what was confirmed on the organization's own website goes on the site.
  if (!o.verified) { skipped.notConfirmed++; continue; }
  if (o.status !== "active") { skipped.notActive++; continue; }
  if (OFF_SEASON.has(o.name)) { skipped.offSeason++; continue; }
  if (
    o.routes.every((r) => NOT_DONATION.has(r)) || EXCHANGE.has(o.name) || SELL_OR_PAID.has(o.name) || BUSINESS_ONLY.has(o.name) || RESTRICTED.has(o.name) ||
    o.who_can_donate === "businesses_only" || (o.org_type === "government" && CITY_DISPOSAL.test(o.name) && !/textile/i.test(o.name))
  ) {
    skipped.notDonation.push(o.name);
    continue;
  }
  const how = sorted[o.id];
  if (!how) skipped.unsorted.push(o.name);
  const general = valid(how?.general);
  const refuses = valid(how?.refuses).filter((c) => !general.includes(c));
  const categories = uniq([...(how ? valid(how.categories) : categoriesFor(o.accepts)), ...general]);
  if (!categories.length) { skipped.noCategory.push(o.name); continue; }
  // Items can be named in any category the org is under, or under one it takes across the board.
  const allowed = new Set([...categories, ...general.flatMap(descendants)]);
  const named = uniq([...namedItems(o.accepts, allowed), ...(how?.named ?? []).map((n) => tokens(n).join(" "))]).sort();
  // Unattended bins often take less than the organization does through its stores or pickups.
  const binCats = how?.bins?.length ? valid(how.bins) : null;
  const methods = uniq(o.methods.map((m) => METHOD[m]).filter(Boolean));
  const sites = o.locations.filter((l) => !NOT_A_DROP_OFF.test(l.notes ?? ""));
  if (!sites.length && !methods.some((m) => m !== "drop_off" && m !== "bin" && m !== "fridge")) {
    skipped.noMethod.push(o.name); // nowhere to go and no pickup or mail-in
    continue;
  }

  const base = {
    orgId: o.id,
    orgName: o.name,
    orgType: ORG_TYPE[o.org_type ?? ""] ?? "nonprofit",
    categories,
    general,
    named,
    refuses,
    feeNote: o.fees?.length ? uniq(o.fees).join(" ") : null,
    doesNotAccept: refusalRules(o.does_not_accept),
    minCondition: minCondition(o.condition_required),
    phone: o.phone,
    email: o.email,
    website: o.donation_page_url ?? o.website,
    season: SEASON[o.name] ?? null,
    verified: o.verified,
    lastVerified: o.verified ? o.last_checked : null,
  };
  // Fees are in feeNote and pickup rules in orgs.json, so notes carry only what is about this one place.
  const extra: (string | null)[] = [];
  const newId = (text: string) => {
    let id = slugify(text).slice(0, 70).replace(/-$/, "");
    for (let n = 2; seen.has(id); n++) id = `${slugify(text).slice(0, 66)}-${n}`;
    seen.add(id);
    return id;
  };

  // Somewhere to send the things the bins do not take: a pickup or mail-in entry.
  const away = methods.filter((m) => m !== "drop_off" && m !== "bin" && m !== "fridge");
  const onlyBins = sites.length > 0 && sites.every((l) => l.location_type === "bin");
  if (!sites.length || (binCats && onlyBins && away.length)) {
    locations.push({
      id: newId(o.name), ...base, name: o.name, address: null, cities: [], zip: null,
      methods: away,
      notes: extra.filter(Boolean).join(" ") || null,
      ...DEFAULT_CENTER, precision: "region", hours: [], hoursNote: null,
    });
  }
  for (const l of sites) {
    const p = place(l);
    const kind = l.location_type ?? "";
    let m = methods;
    if (kind === "bin") m = ["bin"];
    else if (kind === "fridge") m = ["fridge"];
    else if (kind === "curbside_program") m = ["free_pickup"];
    else {
      m = methods.filter((x) => x !== "bin" && x !== "fridge");
      if (!m.length) m = ["drop_off"];
    }
    // A far-away address is a mail-in or admin site, not somewhere to drive to.
    if (p.precision === "region") m = m.filter((x) => x !== "drop_off" && x !== "bin" && x !== "fridge");
    if (!m.length) m = methods.includes("mail") ? ["mail"] : ["appointment"];
    const name = l.name && l.name !== o.name ? l.name : o.name;
    const here = kind === "bin" && binCats
      ? { categories: binCats, general: binCats.filter((c) => underGeneral(c, general)) }
      : {};
    locations.push({
      id: newId(name === o.name ? o.name : `${o.name} ${name}`), ...base, ...here, name,
      address: l.street_address, cities: l.city ? [l.city.split("(")[0].trim()] : [], zip: l.zip,
      methods: m,
      notes: [l.notes, ...extra].filter(Boolean).join(" ") || null,
      lat: p.lat, lng: p.lng, precision: p.precision,
      hours: [], // free-text hours are not parsed yet; see hoursNote
      hoursNote: l.donation_hours,
    });
  }

  details[o.id] = {
    name: o.name, mission: o.mission, website: o.website, donationUrl: o.donation_page_url,
    wishlistUrl: o.wishlist_url ?? null, accepts: distinct(o.accepts), doesNotAccept: distinct(o.does_not_accept),
    urgentNow: o.urgent_now ?? [], giftCards: o.gift_cards_wanted ?? [], whoCanDonate: o.who_can_donate ?? null,
    fees: o.fees ?? [], pickup: o.pickup_details ?? [], seasonal: o.seasonal ?? [], notes: o.notes,
    sources: sameUrlOnce(o.source_urls.filter((u) => /^https?:\/\//.test(u))), verified: o.verified, lastChecked: o.last_checked,
  };
}

writeFileSync(resolve(outDir, "locations.json"), JSON.stringify(locations, null, 1) + "\n");
writeFileSync(resolve(outDir, "orgs.json"), JSON.stringify(details, null, 1) + "\n");

const count = (k: string, v: string) => locations.filter((l) => l[k] === v).length;
console.log(`${locations.length} locations from ${Object.keys(details).length} organizations`);
console.log(`pins: ${count("precision", "address")} by address, ${count("precision", "town")} by town, ${count("precision", "region")} regional or mail-in`);
console.log(`left off the site: ${skipped.notConfirmed} not confirmed on the org's own site, ${skipped.notActive} not active, ${skipped.offSeason} off-season drives`);
console.log(`recycling, exchange or business-only, not listed as donation places (${skipped.notDonation.length})`);
if (skipped.unsorted.length) console.log(`NOT IN org-categories.json, sorted by keyword only (${skipped.unsorted.length}): ${skipped.unsorted.join("; ")}`);
console.log(`no matching category (${skipped.noCategory.length}): ${skipped.noCategory.join("; ")}`);
console.log(`nowhere to go and no pickup or mail-in (${skipped.noMethod.length}): ${skipped.noMethod.join("; ")}`);
