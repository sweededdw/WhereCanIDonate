// The AI reading of a search: turns what a visitor typed ("clearing out my
// mom's place: a recliner, dishes, her old laptop") into the site's own
// categories, so the ordinary search can run on it. Claude never names a
// place; it only picks from CATEGORIES, and src/lib/search.ts does the rest.
// Server only: it needs ANTHROPIC_API_KEY.

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { CATEGORIES } from "./categories";
import { matchCategories } from "./search";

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

When the visitor names a thing, use the most specific category that fits it (a crib is baby gear, not furniture).
Leave out words that are not things to give (who it belonged to, why they are giving it, the visitor's town).
Put anything that fits no category in "unmatched". Never make up a category.

Categories (slug: name, then examples):
${CATEGORIES.map((c) => `${c.slug}: ${c.name}${c.aliases.length ? ` (${c.aliases.slice(0, 12).join(", ")})` : ""}`).join("\n")}`;

export type Understood = {
  /** A query the keyword search understands: "furniture, kitchenware, laptop". */
  q: string;
  /** What the visitor named that no category covers. */
  unmatched: string[];
};

let client: Anthropic | null = null;

/** null when Claude could not read it; the caller keeps the visitor's own words. */
export async function understand(text: string): Promise<Understood | null> {
  // Short timeout, one retry (8s at worst, under the page's 10s): the visitor is waiting.
  client ??= new Anthropic({ timeout: 4_000, maxRetries: 1 });
  const response = await client.messages.parse({
    model: MODEL,
    max_tokens: 2000,
    output_config: { effort: "low", format: zodOutputFormat(Reading) },
    system: SYSTEM,
    messages: [{ role: "user", content: text }],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) return null;
  const { items, unmatched } = response.parsed_output;
  const phrases = [...new Set(items.map((i) => PHRASE.get(i.category)).filter((p): p is string => !!p))];
  if (!phrases.length) return null;
  return { q: phrases.join(", ").toLowerCase(), unmatched };
}
