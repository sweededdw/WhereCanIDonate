import { describe, expect, test } from "vitest";
import { changedWords, changesRealWord, editDistance, isSpellingFix, suggestSpelling } from "./typos";

describe("editDistance", () => {
  test("counts added, dropped, changed and swapped letters", () => {
    expect(editDistance("coat", "coat")).toBe(0);
    expect(editDistance("cot", "coat")).toBe(1);
    expect(editDistance("caot", "coat")).toBe(1);
    expect(editDistance("strolr", "stroller")).toBe(2);
  });
});

describe("isSpellingFix", () => {
  test.each([
    ["wintr caot", "winter coat"],
    ["cuoch", "couch"],
    ["wintercoat", "winter coat"],
    ["Reclinr and a labtop", "Recliner and a laptop"],
  ])("%s -> %s is a slip", (a, b) => expect(isSpellingFix(a, b)).toBe(true));

  test.each([
    ["winter coat", "winter coat"],
    ["Winter coat", "winter coat."],
    ["kids' clothes", "kids clothes"],
    ["StandWithUs merch", "adult clothing"],
    ["sofa", "tote"],
    ["couch", ""],
  ])("%s -> %s is not", (a, b) => expect(isSpellingFix(a, b)).toBe(false));
});

test("changedWords names only the corrected words", () => {
  expect([...changedWords("wintr coat", "winter coat")]).toEqual(["winter"]);
});

describe("suggestSpelling", () => {
  test.each([
    ["wintr caot", "winter coat"],
    ["cuoch", "couch"],
    ["hijing", "hiking"],
    ["campign", "camping"],
    ["strolller", "stroller"],
    ["40 paperbaks", "40 paperbacks"],
    ["couch, labtop", "couch, laptop"],
  ])("%s -> %s", (a, b) => expect(suggestSpelling(a)).toBe(b));

  test.each(["winter coat", "StandWithUs merch", "xqzzkw", "", "car", "boat", "cot", "rubber gloves", "bike helmet"])("leaves %s alone", (q) =>
    expect(suggestSpelling(q)).toBeNull());
});

describe("changesRealWord", () => {
  test.each([["cot", "coat"], ["boat", "coat"], ["my car", "my cat"]])("%s is not a slip for %s", (a, b) =>
    expect(changesRealWord(a, b)).toBe(true));
  test.each([["wintr caot", "winter coat"], ["labtop", "laptop"], ["wintercoat", "winter coat"]])("%s is a slip for %s", (a, b) =>
    expect(changesRealWord(a, b)).toBe(false));
});
