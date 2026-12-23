// The visitor's last two searches (what and where), kept in this browser only.
// The home page filing cabinet turns them into folders, so someone who looked
// for books in Brighton finds a "Books, Brighton" folder waiting for them.
// Nothing here leaves the browser.

const KEY = "wcid:recent";
const MAX = 2;

export type RecentSearch = {
  /** What they're giving, as shown: "books", "books and winter coat". */
  what: string;
  /** Neighborhood or town: "Brighton", "Cambridge". */
  place: string;
  /** Where the folder opens: the same search again. */
  href: string;
  /** Up to three icon names from public/items. */
  icons: string[];
};

/** "Boston (Fenway)" -> "Fenway"; "Cambridge" stays. */
export function placeName(town: string) {
  const m = town.match(/\(([^)]+)\)\s*$/);
  return (m ? m[1] : town).trim();
}

/** "books", "books and coats", "books, coats and 2 more". */
export function whatLabel(names: string[]) {
  const n = names.map((s) => s.toLowerCase());
  if (n.length <= 2) return n.join(" and ");
  return `${n[0]}, ${n[1]} and ${n.length - 2} more`;
}

export function readRecent(): RecentSearch[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v)
      ? v.filter((r): r is RecentSearch => r && typeof r.what === "string" && typeof r.place === "string" && typeof r.href === "string" && r.href.startsWith("/")).slice(0, MAX)
      : [];
  } catch {
    return [];
  }
}

export function saveRecent(r: RecentSearch) {
  if (!r.what.trim() || !r.place.trim()) return;
  try {
    const same = (a: RecentSearch) => a.what === r.what && a.place === r.place;
    const next = [r, ...readRecent().filter((a) => !same(a))].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
}

/** Icons for a typed search ("couch, books"), for the items we know by name. */
export function iconsForQuery(q: string, items: { name: string; query: string; icon: string }[]) {
  const parts = q.split(",").map((p) => p.trim().toLowerCase()).filter(Boolean);
  const icons: string[] = [];
  for (const part of parts) {
    const hit = items.find((i) => i.name.toLowerCase() === part || i.query === part || part.includes(i.query));
    if (hit && !icons.includes(hit.icon)) icons.push(hit.icon);
  }
  return icons.slice(0, 3);
}
