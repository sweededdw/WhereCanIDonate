// Checks from real searches, grouped by the fix they belong to. Run one group:
//   npx vitest run src/lib/stress.test.ts -t "Prompt 2"
import { describe, expect, test } from "vitest";
import { disposalGuideFor } from "@/data/disposal";
import { guessCondition, matchCategories, search, unknownWords } from "./search";

const run = (q: string) =>
  search({ q, origin: { lat: 42.3647, lng: -71.1042 }, condition: null, methods: [], openNow: false, now: new Date("2026-12-28T12:00:00") });
const orgs = (q: string) => {
  const r = run(q);
  return new Set([...r.nearby, ...r.regional].map((x) => x.loc.orgId ?? x.loc.orgName));
};

describe("Prompt 2: condition words", () => {
  test.each([
    // like new
    ["like new couch", "like_new"],
    ["like-new crib", "like_new"],
    ["Barely worn boots", "like_new"],
    ["hardly used blender", "like_new"],
    ["rarely used treadmill", "like_new"],
    ["dress worn once", "like_new"],
    ["suit, worn only twice", "like_new"],
    // new
    ["never worn boots", "new"],
    ["never been used toaster", "new"],
    ["shampoo never opened", "new"],
    ["unworn shoes", "new"],
    ["new socks", "new"],
    ["unopened diapers", "new"],
    ["jacket with tags on", "new"],
    // used
    ["gently worn shoes", "used"],
    ["gently used coat", "used"],
    ["lightly used toys", "used"],
    ["slightly worn jeans", "used"],
    ["well worn boots", "used"],
    ["well-loved teddy bear", "used"],
    ["used books", "used"],
    ["secondhand clothes", "used"],
    ["second hand clothes", "used"],
    ["pre-owned laptop", "used"],
    // worn
    ["worn shoes", "worn"],
    ["worn out sneakers", "worn"],
    ["torn towels", "worn"],
    ["stained shirt", "worn"],
    ["shirt with a stain", "worn"],
    ["jeans with holes", "worn"],
    ["cracked mirror", "worn"],
    ["damaged table", "worn"],
    ["broken chair", "worn"],
    // a flaw it doesn't have
    ["shirt with no holes", null],
    ["couch not broken", null],
    ["coat without stains", null],
    ["couch, no rips, stains or holes", null],
    ["sofa that isn't torn", null],
    ["shoes not worn out", null],
    ["new shirt with no stains", "new"],
    ["used couch, not broken", "used"],
    // a flaw it doesn't have, then one something else has
    ["couch not broken, torn towels", "worn"],
    // names and things, not conditions
    ["New Balance sneakers", null],
    ["New York Yankees hat", null],
    ["donut holes", null],
    ["hole punch", null],
    ["wood stain", null],
    ["stain remover", null],
    ["stained glass lamp", null],
    ["broken-in boots", null],
    ["couch", null],
  ])("%s -> %s", (q, condition) => expect(guessCondition(q)).toBe(condition));

  test.each(["gently worn shoes", "like new couch", "shirt with no holes", "couch not broken", "never worn boots", "well loved books", "second hand clothes", "pre-owned laptop", "barely used stroller"])(
    "%s has no word to ask the AI about",
    (q) => expect(unknownWords(q)).toEqual([]),
  );

  test("the AI is still asked about wood stain and stain remover", () => {
    expect(unknownWords("wood stain")).not.toEqual([]);
    expect(unknownWords("stain remover")).not.toEqual([]);
  });

  test("gently worn shoes go where used shoes go, not to textile recyclers only", () => {
    expect(orgs("gently worn shoes")).toEqual(orgs("used shoes"));
    expect(orgs("gently worn shoes").size).toBeGreaterThan(orgs("worn out shoes").size * 3);
  });

  test.each([
    ["shirt with no holes", "shirt"],
    ["couch not broken", "couch"],
    ["couch, no rips, stains or holes", "couch"],
    ["couch not worn out", "couch"],
  ])("%s finds what %s finds", (q, plain) => {
    expect(orgs(q)).toEqual(orgs(plain));
    expect(run(q).missed).toEqual([]);
  });

  test("no torn-clothes guide for a shirt with no holes", () => {
    const guide = (q: string) => disposalGuideFor(q, matchCategories(q).direct, guessCondition(q))?.slug;
    expect(guide("shirt with no holes")).toBeUndefined();
    expect(guide("shirt with holes")).toBe("worn-clothes");
  });
});
