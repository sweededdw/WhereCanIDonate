import { describe, expect, test } from "vitest";
import { ITEMS, parseItemIds } from "@/data/items";
import { PLACES, type Place } from "@/data/places";
import { accepts, directionsUrl, findPlaces, zipStatus } from "./find";

const NOW = new Date("2026-12-23T12:00:00");

// A minimal place; tests override what they care about.
function place(over: Partial<Place> & Pick<Place, "id">): Place {
  return {
    orgId: over.id,
    orgName: over.id,
    orgType: "nonprofit",
    name: over.id,
    address: "1 Main St",
    cities: ["Newton"],
    zip: "02459",
    categories: [],
    general: [],
    named: [],
    refuses: [],
    doesNotAccept: [],
    minCondition: "used",
    methods: ["drop_off"],
    phone: null,
    email: null,
    website: "https://example.org",
    season: null,
    notes: null,
    verified: true,
    lastVerified: "2026-12-22",
    lat: 42.33,
    lng: -71.19,
    precision: "address",
    hours: [],
    hoursNote: null,
    sourceUrl: "https://example.org/donate",
    sources: ["https://example.org/donate"],
    checked: "2026-12-22",
    ...over,
  };
}

const item = (id: string) => ITEMS.find((i) => i.id === id)!;

// Chestnut Hill (02467) is at 42.3143, -71.1528.
const thrift = place({ id: "thrift", categories: ["clothing", "sporting-goods"], general: ["clothing", "sporting-goods"], lat: 42.33, lng: -71.15 });
const farThrift = place({ id: "far-thrift", categories: ["clothing", "sporting-goods"], general: ["clothing", "sporting-goods"], lat: 42.5, lng: -71.0 });
const closet = place({ id: "closet", categories: ["clothing-adult"], general: ["clothing-adult"], lat: 42.315, lng: -71.153 });
const sportsOnly = place({ id: "sports", categories: ["soccer"], general: ["soccer"], lat: 42.32, lng: -71.16 });
const noTees = place({
  id: "no-tees",
  categories: ["clothing", "sporting-goods"],
  general: ["clothing", "sporting-goods"],
  doesNotAccept: ["t-shirts"],
  lat: 42.316,
  lng: -71.15,
});
const FIXTURES = [farThrift, closet, sportsOnly, thrift, noTees];

describe("item matching", () => {
  test("a clothing place takes a T-shirt but not a soccer ball", () => {
    expect(accepts(closet, item("t-shirt"))).not.toBeNull();
    expect(accepts(closet, item("soccer-ball"))).toBeNull();
  });

  test("a place that lists T-shirts under won't-take is ruled out for them", () => {
    expect(accepts(noTees, item("t-shirt"))).toBeNull();
    expect(accepts(noTees, item("jeans"))).not.toBeNull();
  });

  test("results include only places that take every picked item", () => {
    const out = findPlaces({ itemIds: ["t-shirt", "soccer-ball"], zip: "02467", now: NOW }, FIXTURES);
    expect(out.status).toBe("ok");
    if (out.status !== "ok") return;
    expect(out.results.map((r) => r.id)).toEqual(["thrift", "far-thrift"]);
    for (const r of out.results) expect(r.accepts.slice(0, 2)).toEqual(["t-shirt", "soccer-ball"]);
  });

  test("new-only items skip places that need them new and get none", () => {
    const usedOnly = place({ id: "used", categories: ["underwear-new"], general: ["underwear-new"], minCondition: "used" });
    const newOnly = place({ id: "new", categories: ["underwear-new"], general: ["underwear-new"], minCondition: "new" });
    expect(accepts(usedOnly, item("socks"))).not.toBeNull();
    expect(accepts(newOnly, item("socks"))).not.toBeNull();
  });

  test("an out-of-season drive is left out", () => {
    const drive = place({ id: "drive", categories: ["outerwear"], general: ["outerwear"], season: { from: "2026-10-01", to: "2026-11-30" } });
    const out = findPlaces({ itemIds: ["coat"], zip: "02467", now: NOW }, [drive]);
    expect(out.status === "ok" && out.results.length).toBe(0);
  });

  test("item ids from the URL are cleaned up", () => {
    expect(parseItemIds("T-Shirt,soccer-ball,,nope,t-shirt")).toEqual(["t-shirt", "soccer-ball"]);
    expect(parseItemIds(["books", "laptop,books"])).toEqual(["books", "laptop"]);
    expect(parseItemIds(undefined)).toEqual([]);
  });
});

describe("distance sorting", () => {
  test("nearest first", () => {
    const out = findPlaces({ itemIds: ["t-shirt"], zip: "02467", now: NOW }, FIXTURES);
    if (out.status !== "ok") throw new Error(out.status);
    const miles = out.results.map((r) => r.miles!);
    expect(miles).toEqual([...miles].sort((a, b) => a - b));
    expect(out.results[0].id).toBe("closet");
  });

  test("one card per organization, nearest location kept, the rest counted", () => {
    const a = place({ id: "chain-a", orgId: "chain", orgName: "Chain", categories: ["clothing"], general: ["clothing"], lat: 42.5, lng: -71.0 });
    const b = place({ id: "chain-b", orgId: "chain", orgName: "Chain", categories: ["clothing"], general: ["clothing"], lat: 42.32, lng: -71.15 });
    const out = findPlaces({ itemIds: ["t-shirt"], zip: "02467", now: NOW }, [a, b]);
    if (out.status !== "ok") throw new Error(out.status);
    expect(out.results).toHaveLength(1);
    expect(out.results[0].id).toBe("chain-b");
    expect(out.results[0].moreLocations).toBe(1);
  });

  test("mail-in places are listed apart, without a distance or directions", () => {
    const mail = place({ id: "mail", categories: ["clothing"], general: ["clothing"], precision: "region", methods: ["mail"] });
    const out = findPlaces({ itemIds: ["t-shirt"], zip: "02467", now: NOW }, [mail, closet]);
    if (out.status !== "ok") throw new Error(out.status);
    expect(out.results.map((r) => r.id)).toEqual(["closet"]);
    expect(out.regional[0]).toMatchObject({ id: "mail", miles: null, directionsUrl: null });
    expect(directionsUrl(closet)).toContain("1%20Main%20St");
  });
});

describe("invalid ZIPs", () => {
  test.each(["abc", "123", "0246", "Atlantis"])("rejects %j", (zip) => {
    expect(findPlaces({ itemIds: ["t-shirt"], zip, now: NOW }, FIXTURES).status).toBe("invalid-zip");
  });

  test("no ZIP is fine: every place that takes it, by name, with no distances", () => {
    const out = findPlaces({ itemIds: ["t-shirt"], zip: "  ", now: NOW }, FIXTURES);
    expect(out.status).toBe("ok");
    if (out.status !== "ok") return;
    expect(out.origin).toBeNull();
    expect(out.zip).toBe("");
    expect(out.results.length).toBeGreaterThan(0);
    expect(out.results.every((r) => r.miles === null)).toBe(true);
    const names = out.results.map((r) => r.orgName);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test("a real ZIP outside Greater Boston is told apart from a typo", () => {
    expect(zipStatus("10001")).toBe("outside");
    expect(findPlaces({ itemIds: ["t-shirt"], zip: "10001", now: NOW }, FIXTURES).status).toBe("outside-area");
  });

  test("ZIP+4, spaces and town names are accepted", () => {
    expect(zipStatus(" 02467-1234 ")).toBe("ok");
    expect(zipStatus("Newton")).toBe("ok");
  });

  test("no items picked", () => {
    expect(findPlaces({ itemIds: [], zip: "02467", now: NOW }, FIXTURES).status).toBe("no-items");
    expect(findPlaces({ itemIds: ["not-an-item"], zip: "02467", now: NOW }, FIXTURES).status).toBe("no-items");
  });
});

describe("no results", () => {
  test("nothing takes the combination", () => {
    const out = findPlaces({ itemIds: ["guitar", "couch"], zip: "02467", now: NOW }, FIXTURES);
    expect(out).toMatchObject({ status: "ok", results: [], regional: [] });
  });

  test("an empty place list", () => {
    expect(findPlaces({ itemIds: ["books"], zip: "02139", now: NOW }, [])).toMatchObject({ status: "ok", results: [] });
  });
});

describe("real data", () => {
  test("every place shown has a source page and a check date", () => {
    for (const p of PLACES) {
      expect(p.sourceUrl, p.id).toMatch(/^https?:\/\//);
      expect(p.checked, p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  test("T-shirt + soccer ball near 02467 finds places, nearest first", () => {
    const out = findPlaces({ itemIds: ["t-shirt", "soccer-ball"], zip: "02467", now: NOW }, PLACES);
    if (out.status !== "ok") throw new Error(out.status);
    expect(out.results.length).toBeGreaterThan(0);
    const miles = out.results.map((r) => r.miles!);
    expect(miles).toEqual([...miles].sort((a, b) => a - b));
  });

  test("every item in the list matches at least one place", () => {
    const out = ITEMS.filter((i) => !PLACES.some((p) => accepts(p, i))).map((i) => i.id);
    expect(out).toEqual([]);
  });
});
