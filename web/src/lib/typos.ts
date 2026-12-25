// Small spelling slips in a search ("wintr caot"). The AI reading does the
// fixing (src/lib/understand.ts), because it can tell a slip from a real word
// we don't list ("boat" is not "coat"). This file checks that what it changed
// really is a slip, and makes a guess of its own to offer when the AI can't
// be reached.

import { BROAD_ALIASES, CATEGORIES } from "./categories";
import { matchCategories, unknownWords } from "./search";

/** Letters to add, drop, change or swap with a neighbor to turn a into b. */
export function editDistance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** Two letters in a word, one in a short word: "caot" is a slip, "sofa" for "tote" is not. */
const slipsAllowed = (word: string) => (word.length <= 4 ? 1 : 2);

const plain = (text: string) =>
  text.toLowerCase().replace(/[’']/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Is `fixed` the same text with only small spelling slips corrected? False when nothing changed. */
export function isSpellingFix(typed: string, fixed: string) {
  const a = plain(typed);
  const b = plain(fixed);
  if (!b.length || a.join(" ") === b.join(" ")) return false;
  // A missing or extra space ("wintercoat") changes the word count.
  if (a.length !== b.length) return editDistance(a.join(" "), b.join(" ")) <= 2;
  return a.every((w, i) => w === b[i] || editDistance(w, b[i]) <= slipsAllowed(w));
}

/** Which words of `fixed` differ from what was typed, for highlighting. */
export function changedWords(typed: string, fixed: string) {
  const had = new Set(plain(typed));
  return new Set(plain(fixed).filter((w) => !had.has(w)));
}

const VOCABULARY = [
  ...new Set(
    [...CATEGORIES.flatMap((c) => [c.name, ...c.aliases]), ...Object.values(BROAD_ALIASES).flat()]
      .flatMap((p) => p.toLowerCase().split(/[^a-z']+/))
      .filter((w) => w.length >= 3),
  ),
];

/** The search with unknown words swapped for the closest ones we know, or null when nothing is close. */
export function suggestSpelling(query: string): string | null {
  const fixed = query.replace(/[\p{L}’']+/gu, (typed) => {
    const word = typed.toLowerCase();
    if (word.length < 3 || !unknownWords(word).length) return typed;
    let best = typed;
    let bestScore = Infinity;
    for (const v of VOCABULARY) {
      if (Math.abs(v.length - word.length) > 2) continue;
      const distance = editDistance(word, v);
      if (distance > slipsAllowed(word)) continue;
      // People rarely get the first letter wrong, so it settles near-ties.
      const score = distance + (v[0] === word[0] ? 0 : 0.5);
      if (score < bestScore) [best, bestScore] = [v, score];
    }
    return best;
  });
  return fixed !== query && matchCategories(fixed).direct.length ? fixed : null;
}
