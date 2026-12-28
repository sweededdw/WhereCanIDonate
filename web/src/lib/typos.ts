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

/** Our own guess is held to less: one letter unless the word is long ("rubber" is not "lumber"). */
const guessSlips = (word: string) => (word.length <= 6 ? 1 : 2);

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

// Real words a letter or two from something we list. "Boat" is not a slip for
// "coat", so these are never "corrected", by us or by the AI.
const REAL_WORDS = new Set(
  `carpet carton rubber house air bar barn bass bath bean bear beer bell bill bird blood blow boar bolt bone boon both bow bowl brass brick bulb bull bus cab cage cake camp cap
  cape card care cargo cart case cash cast cave chain chalk charm chart chat chest child chip city clay cloak clock closet cloth clover coal coast
  coil coin cook cool copper cord cork corn cost cot course court cover cow crab crane crow cube curb dash date deck deer dish dock doe dot drain
  drape draw dream drill drink drive duck dust face farm fern file film fin fish flag flat flute foam foil fork frog fuel fur game gate gem goat gold gown
  grass grill gum gun hair ham hand hanger harp hat hay head heart heat hen home hook hoop horn horse host hot house ice ink iron island jar jeep jet jug
  kite kitten land lap lava lawn lead leaf lens lid light lime line lion lock log love lung mail map mask mat meal metal mint mole money moon moose
  motor mouse mud nail neck nest nut oar oil pack paddle page pail pallet panel park part paste patch path pea pear pen pet pie pig pill pin pine pipe
  pit plan plane plant plasma plate play plum pole pony pool post powder power pump quartz rack radio rail rain ram ranch rat ring road rock rod roof room
  rope rose sack saddle safe sail salad salt sand sauce scale school scrap screen seal seat sewer ship shed sheep shelter shop shower sign silk silver ski skin
  sled slide snake snow soda song spice spoon spring stage stair stamp star steel stem stick stock stone stool storm straw stream string sugar sun swan
  sweet sword tack tail tank tap tape tar tarp taxi team tile time tin tire toad tomb tool top tour tower town tractor train tram tray tree trophy tub tube
  tuna turf tux van vase veil vine wagon wall wand water wax weed well wheel wig wind wine wing wire wolf worm yard yacht zoo`
    .split(/\s+/),
);
const isRealWord = (w: string) => VOCABULARY.includes(w) || VOCABULARY.includes(`${w}s`) || REAL_WORDS.has(w) || (w.endsWith("s") && REAL_WORDS.has(w.slice(0, -1)));

/** Did "fixing" the text swap out a word that was fine as typed ("cot" for "coat")? */
export function changesRealWord(typed: string, fixed: string) {
  const kept = new Set(plain(fixed));
  // "winter coat" from "winterc oat" moves a space; only same-length texts line up word for word.
  return plain(typed).length === plain(fixed).length && plain(typed).some((w) => !kept.has(w) && isRealWord(w));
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
    if (word.length < 3 || isRealWord(word) || !unknownWords(word).length) return typed;
    let best = typed;
    let bestScore = Infinity;
    for (const v of VOCABULARY) {
      if (Math.abs(v.length - word.length) > 2) continue;
      const distance = editDistance(word, v);
      if (distance > guessSlips(word)) continue;
      // People rarely get the first letter wrong, so it settles near-ties.
      const score = distance + (v[0] === word[0] ? 0 : 0.5);
      if (score < bestScore) [best, bestScore] = [v, score];
    }
    return best;
  });
  return fixed !== query && matchCategories(fixed).direct.length ? fixed : null;
}
