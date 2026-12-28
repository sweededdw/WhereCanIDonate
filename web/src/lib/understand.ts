// The AI reading of a search: turns what a visitor typed ("clearing out my
// mom's place: a recliner, dishes, her old laptop") into the site's own
// categories, so the ordinary search can run on it. Claude never names a
// place; it only picks from CATEGORIES, and src/lib/search.ts does the rest.
// Server only: it needs ANTHROPIC_API_KEY.

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { CATEGORIES } from "./categories";
import { matchCategories, unknownWords } from "./search";
import { changesRealWord, isSpellingFix, suggestSpelling } from "./typos";

// The cheapest current model: picking items out of a sentence is an easy job.
const MODEL = "claude-haiku-5-5";

// For each category, a phrase the keyword search reads back as that category,
// so the rewritten query lands exactly where Claude pointed.
const PHRASE = new Map(
  CATEGORIES.map((c) => {
    const phrase = [c.name, ...c.aliases].find((p) => {
      const m = matchCategories(p);
      return m.direct.length === 1 && m.direct[0] === c.slug;
    });
    return [c.slug, phrase ?? c.name] as const;
  }),
);

const SLUGS = CATEGORIES.map((c) => c.slug) as [string, ...string[]];

const Reading = z.object({
  corrected: z.string().describe("The visitor's text with spelling slips fixed, otherwise exactly as typed"),
  items: z.array(
    z.object({
      said: z.string().describe("The visitor's own words this comes from"),
      category: z.enum(SLUGS),
    }),
  ),
  unmatched: z.array(z.string()).describe("Things the visitor named that fit no category"),
});

const SYSTEM = `You read searches on a directory of places around Boston that take donated goods.
A visitor has typed what they want to give away, in their own words. Work out which categories below cover it, so the search can find places that take it.

Visitors often don't name the actual objects. They name a brand, a team, a school, a cause or organization, an event, a hobby, a room, or a life change ("StandWithUs merch", "Red Sox stuff", "leftovers from our 5K", "my old dorm room", "baby stuff my kids outgrew"). Use what you know about that context to work out the physical things it most likely means, and list a category for each kind. Merch from an organization or cause is usually T-shirts and hoodies, hats, tote bags, stickers, water bottles, and wristbands or pins, so "StandWithUs merch" covers adult clothing, bags and accessories. When it could mean several kinds of things, list each likely kind with the same "said", up to about five. Skip guesses that are only remotely possible.

People type fast. First write their text in "corrected", fixing words that are misspelled by a letter or two ("wintr caot" is "winter coat", "labtop" is "laptop"), and read the corrected text from then on. Change nothing else: keep their wording, order and punctuation. Slips are often a neighboring key ("hijing" is "hiking", j is next to k), two letters swapped, or one missing or doubled. When a word could be fixed more than one way, choose the one that is a thing to give or a hobby ("campign" is "camping", not "campaign"). A real word, or a name, brand or bit of slang you actually recognize, is not a slip, even if it looks close to a category ("boat" is not "coat"). But a word you don't recognize that is a letter or two from an everyday object or hobby is a slip, not a name.
Some messages end with a guess from a simple spell-checker. It only knows a short word list, so use it only when the word really is misspelled. If nothing is misspelled, repeat the text as it is.

When the visitor names a thing, use the most specific category that fits it (a crib is baby gear, not furniture).
Leave out words that are not things to give (who it belonged to, why they are giving it, the visitor's town).
Put anything that fits no category in "unmatched". Never make up a category, and never stretch one to fit: a wrong category sends someone across town for nothing.
"Cars and other vehicles" means the real thing. Toy cars are toys, car seats are baby gear, and car parts, tires and batteries fit nothing.
Money, blood, hair, medicine, weapons, houses and land fit nothing either.

Categories (slug: name, then examples):
${CATEGORIES.map((c) => `${c.slug}: ${c.name}${c.aliases.length ? ` (${c.aliases.slice(0, 12).join(", ")})` : ""}`).join("\n")}`;

export type Understood = {
  /** A query the keyword search understands: "furniture, kitchenware, laptop". */
  q: string;
  /** What the visitor named that no category covers. */
  unmatched: string[];
  /** Their words with a typo or two fixed ("winter coat"), or null when there was none. */
  meant: string | null;
};

let client: Anthropic | null = null;

/** null when Claude could not read it; the caller keeps the visitor's own words. */
export async function understand(text: string, again = false): Promise<Understood | null> {
  // Short timeout, one retry (8s at worst, under the page's 10s): the visitor is waiting.
  client ??= new Anthropic({ timeout: 4_000, maxRetries: 1 });
  const guess = suggestSpelling(text);
  const response = await client.messages.parse({
    model: MODEL,
    max_tokens: 2000,
    output_config: { effort: "low", format: zodOutputFormat(Reading) },
    system: SYSTEM,
    messages: [{ role: "user", content: guess ? `${text}\n\n(Spell-checker's guess: ${guess})` : text }],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) return null;
  const { items, unmatched, corrected } = response.parsed_output;
  // It read a real word as a slip ("cot" as "coat"), so the rest of its answer is about the wrong thing.
  if (isSpellingFix(text, corrected) && changesRealWord(text, corrected)) return null;
  // Only a change of a letter or two per word counts; a rewording is not a typo.
  const meant = isSpellingFix(text, corrected) ? corrected.trim() : null;
  // When fixing the spelling is all the search needed, search exactly that:
  // "winter coat" finds more precise matches than its category does.
  // Not when it would drop something Claude read: the keyword search takes only
  // the longest phrase in "couch and winter coat".
  const found = meant && !unknownWords(meant).length ? matchCategories(meant).expanded : null;
  if (meant && found?.size && items.every((i) => found.has(i.category))) return { q: meant, unmatched, meant };
  // It sometimes fixes the word and then can't place it; spelled right, it can.
  // Once only: the second reading starts from text with nothing left to fix.
  if (meant && !items.length && !again) {
    const second = await understand(meant, true);
    return second && { ...second, meant: second.meant ?? meant };
  }
  // Their own words when the keyword search reads them the same way ("couch" finds
  // more precise matches than "furniture"), otherwise the category's phrase.
  const phraseFor = (i: { said: string; category: string }) => {
    const said = i.said.replace(/[,;\n]+/g, " ").trim();
    const m = matchCategories(said);
    return !unknownWords(said).length && m.direct.length === 1 && m.direct[0] === i.category ? said : PHRASE.get(i.category);
  };
  const phrases = [...new Set(items.map(phraseFor).filter((p): p is string => !!p))];
  if (!phrases.length) return null;
  return { q: phrases.join(", ").toLowerCase(), unmatched, meant };
}
