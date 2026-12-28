import { ancestors, descendants } from "@/lib/categories";
import { matchCategories, tokens, type Location } from "@/lib/search";

// Judgment calls on what's worth showing under "Won't take".
// The research lists average 17 entries a place, and many aren't worth a
// donor's attention:
//   - notes that aren't items ("the page didn't list refused items", "dry");
//   - condition rules nearly every place has (wet, moldy, dirty, stained, torn):
//     these collapse into one "Nothing wet, moldy or stained" line;
//   - things unrelated to what the place takes (a clothing bin saying "no
//     pianos"): nobody would bring them, so they're dropped.
// What's left is what people might actually bring by mistake: items related to
// what the place takes, plus anything that matches the search.

const JUNK = [
  /did not list|page text|\bpage\b|website|read did not|similar cast-offs|program list|asks residents/i,
  /^"?(dry|must be clean|clean|new|used|other|misc\.?|etc\.?|avoid)"?$/i,
];

const CONDITIONS: [RegExp, string][] = [
  [/\bwet\b|\bdamp\b/i, "wet"],
  [/mold|mildew|musty/i, "moldy"],
  [/dirty|soil|unwashed|must be clean|not clean/i, "dirty"],
  [/stain/i, "stained"],
  [/torn|\btears?\b|\brips?\b|ripped|tattered|thread-?bare|holes/i, "torn"],
  [/broken|damaged|not work|don't work|doesn't work|missing parts|unusable|beyond repair/i, "broken"],
  [/bed ?bugs?|infest|moths|lice|pests/i, "with bed bugs"],
  [/pet hair|smoke|odou?r|smell/i, "with pet hair or smells"],
];

export type CuratedRefusals = {
  /** One line covering condition rules, e.g. "Nothing wet, moldy or stained". */
  conditions: string | null;
  /** Items worth listing, most relevant first. */
  items: string[];
  /** Items that mention something in the search (show these in bold). */
  highlighted: Set<string>;
  /** How many raw entries were left out (junk, duplicates, unrelated). */
  dropped: number;
};

function clean(raw: string) {
  const s = raw.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

function joinOr(words: string[]) {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} or ${words[words.length - 1]}`;
}

const catCache = new Map<string, string[]>();
function categoriesOf(text: string) {
  let c = catCache.get(text);
  if (!c) {
    c = matchCategories(text).direct;
    catCache.set(text, c);
  }
  return c;
}

export function curateRefusals(loc: Pick<Location, "doesNotAccept" | "categories">, query = "", matched: string[] = []): CuratedRefusals {
  const family = new Set<string>();
  for (const c of loc.categories) {
    family.add(c);
    ancestors(c).forEach((a) => family.add(a));
    descendants(c).forEach((d) => family.add(d));
  }
  const queryWords = new Set([...tokens(query), ...matched.flatMap((m) => tokens(m.replace(/-/g, " ")))]);

  const conditionHits = new Set<string>();
  const seen = new Set<string>();
  const related: string[] = [];
  const unmapped: string[] = [];
  const highlighted = new Set<string>();
  let kept = 0;

  // Some sources run several refusals together with semicolons; treat each on its own.
  const all = loc.doesNotAccept.flatMap((r) => r.split(/\s*;\s*/)).filter(Boolean);
  for (const raw of all) {
    if (JUNK.some((re) => re.test(raw.trim()))) continue;
    const item = clean(raw);
    if (!item || item.length < 3) continue;
    const key = tokens(item).join(" ");
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const hitsQuery = tokens(item).some((w) => queryWords.has(w));
    const cond = CONDITIONS.filter(([re]) => re.test(item));
    if (cond.length && !hitsQuery) {
      cond.forEach(([, word]) => conditionHits.add(word));
      kept++;
      continue;
    }

    if (hitsQuery) {
      highlighted.add(item);
      related.unshift(item);
      kept++;
      continue;
    }
    const cats = categoriesOf(item);
    if (!cats.length) {
      unmapped.push(item);
      kept++;
    } else if (cats.some((c) => family.has(c) || ancestors(c).some((a) => family.has(a)))) {
      related.push(item);
      kept++;
    }
    // Otherwise it's about something this place doesn't take at all: leave it out.
  }

  const order = CONDITIONS.map(([, w]) => w).filter((w) => conditionHits.has(w));
  return {
    conditions: order.length ? `Nothing ${joinOr(order)}` : null,
    items: [...related, ...unmapped],
    highlighted,
    dropped: all.length - kept,
  };
}

/**
 * The sentence for a caution on a result card. "New ones are fine" is only true
 * when the rule itself is about used items ("used toys"), not when the place
 * takes only part of a category or the rule names other things too.
 */
export function cautionLine(caution: string) {
  const text = caution.trim().replace(/\.+$/, "");
  const rule = text.match(/^Doesn't take (.*)$/)?.[1];
  if (!rule) return `${text}.`;
  return `Check first: doesn't take ${rule}.${/^(gently )?used\b/i.test(rule) ? " New ones are fine." : ""}`;
}
