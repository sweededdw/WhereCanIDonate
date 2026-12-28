import { describe, expect, it } from "vitest";
import { emailBody, mailto } from "./contact";
import { cautionLine } from "./refusals";

describe("emailBody and mailto", () => {
  it("leaves out empty fields", () =>
    expect(emailBody([["Place", " Pantry "], ["Town", "  "], ["Takes", "cans"]])).toBe("Place: Pantry\nTakes: cans"));
  it("keeps what was typed intact in the link", () => {
    const url = new URL(mailto("a@example.org", "Coats & boots?", "Takes: 100% wool\nMore: #1 + 2"));
    expect(url.searchParams.get("subject")).toBe("Coats & boots?");
    expect(url.searchParams.get("body")).toBe("Takes: 100% wool\r\nMore: #1 + 2");
  });
});

describe("cautionLine", () => {
  it.each([
    ["Doesn't take used toys", "Check first: doesn't take used toys. New ones are fine."],
    ["Doesn't take Used underwear", "Check first: doesn't take Used underwear. New ones are fine."],
    ["Doesn't take opened toiletries", "Check first: doesn't take opened toiletries."],
    ["Doesn't take Books, used clothing, food", "Check first: doesn't take Books, used clothing, food."],
    ["Takes only some toys. Check their list first.", "Takes only some toys. Check their list first."],
  ])("%s", (caution, line) => expect(cautionLine(caution)).toBe(line));
});
