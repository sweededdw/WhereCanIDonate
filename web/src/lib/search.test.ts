import { describe, expect, test } from "vitest";
import { CATEGORIES } from "./categories";
import { splitPlace } from "./places";
import { guessCondition, matchCategories, search, splitItems, unknownWords } from "./search";

const run = (q: string) =>
  search({ q, origin: { lat: 42.3418, lng: -71.1212 }, condition: null, methods: [], openNow: false, now: new Date("2026-12-28T12:00:00") });

describe("what a search is read as", () => {
  test.each([
    ["car", ["vehicles"]],
    ["my old car", ["vehicles"]],
    ["boat", ["vehicles"]],
    ["car seat", ["baby-gear"]],
    ["toy car", ["toys"]],
    ["winter coat", ["outerwear"]],
    ["coffee table", ["furniture"]],
    ["laptop", ["electronics"]],
    ["laptop bag", ["bags"]],
    ["bed", ["furniture"]],
    ["book shelf", ["furniture"]],
    ["air conditioner", ["small-appliances"]],
    ["sheets", ["linens"]],
    ["box spring", ["furniture"]],
    ["bags", ["bags"]],
    ["couch and a winter coat", ["furniture", "outerwear"]],
    ["couch, car", ["furniture", "vehicles"]],
    ["books and toys", ["books", "toys"]],
    ["décor", ["decor"]],
  ])("%s", (q, slugs) => expect(matchCategories(q).direct.sort()).toEqual([...slugs].sort()));

  test.each(["coat rack", "car battery", "phone case", "breast milk", "boxes", "house", "ropa de invierno", "???", "40"])(
    "%s is nothing we know, and finds no places",
    (q) => {
      const r = run(q);
      expect(r.understood).toBe(false);
      expect(r.hasQuery).toBe(true);
      expect(r.nearby.length + r.regional.length).toBe(0);
    },
  );

  test("each category's name leads back to it", () => {
    for (const c of CATEGORIES) expect(matchCategories(c.name).direct, c.name).toContain(c.slug);
  });

  test("items are searched one at a time", () => {
    expect(splitItems("couch and a winter coat")).toEqual(["couch", "winter coat"]);
    expect(splitItems("40 paperbacks")).toEqual(["40 paperbacks"]);
    expect(matchCategories("couch, a dragon").missed).toEqual(["a dragon"]);
  });

  test("describing words don't call for the AI", () => {
    expect(unknownWords("my big blue couch")).toEqual([]);
    expect(unknownWords("StandWithUs merch")).toEqual(["standwithu", "merch"]);
  });

  test("a brand is not a condition", () => {
    expect(guessCondition("New Balance sneakers")).toBeNull();
    expect(guessCondition("new socks")).toBe("new");
  });
});

describe("results", () => {
  test("a car finds the car programs and nothing else", () => {
    const r = run("car");
    const found = [...r.nearby, ...r.regional].map((x) => x.loc);
    expect(found.length).toBeGreaterThanOrEqual(5);
    expect(found.every((l) => l.categories.includes("vehicles"))).toBe(true);
  });

  test("a place that names kitchen tables takes tables", () => {
    const orgs = (q: string) => new Set([...run(q).nearby, ...run(q).regional].map((x) => x.loc.orgId));
    for (const id of orgs("kitchen table")) expect(orgs("table")).toContain(id);
  });

  test("a second item never hides places for the first", () => {
    const ids = (q: string) => [...run(q).nearby, ...run(q).regional].map((x) => x.loc.id);
    const both = new Set(ids("couch and a winter coat"));
    for (const id of [...ids("couch"), ...ids("winter coat")]) expect(both.has(id)).toBe(true);
  });
});

describe("splitPlace", () => {
  test.each([
    ["car in brookline", "car"],
    ["car brookline", "car"],
    ["Couch near Newton, MA", "Couch"],
    ["couch, crib in Cambridge", "couch, crib"],
    ["couch 02139", "couch"],
    ["couch in Cambridge 02139", "couch"],
    ["books in reading", "books"],
    ["brookline", ""],
  ])("%s", (text, q) => {
    const r = splitPlace(text);
    expect(r.q).toBe(q);
    expect(r.zip).toMatch(/^\d{5}$/);
  });

  test.each(["summer reading", "40 paperbacks", "winter coat", "toys in good condition", "couch in Paris", ""])("%s names no place", (t) =>
    expect(splitPlace(t)).toEqual({ q: t, zip: null }));

  test("near me is dropped", () => expect(splitPlace("couch near me")).toEqual({ q: "couch", zip: null }));
});
