// What to do with things charities can't take. Shown on /nobody-takes-it and,
// for the matching item, in search results. Keep claims to what's checked:
// the Massachusetts waste bans are MassDEP's (mattresses and textiles since
// Nov 1, 2022); Boston's mattress pickup is boston.gov/mattress. Everything
// else is general advice that holds in any town.

import { ancestors } from "@/lib/categories";
import { withoutDeniedFlaws } from "@/lib/search";

export type DisposalStep = {
  title: string;
  body: string;
  /** Outside link, or a path on this site (starts with "/"). */
  href?: string;
  link?: string;
};

export type DisposalGuide = {
  slug: string;
  title: string;
  /** Why charities usually say no, in one sentence. */
  why: string;
  steps: DisposalStep[];
  /** A Massachusetts rule that applies, if any. */
  law?: string;
  lawHref?: string;
  /** Words in a search that pick this guide ("mattress"). Checked before categories. */
  phrases: string[];
  /** Search categories that pick this guide, including everything under them. */
  categories: string[];
};

export const DISPOSAL: DisposalGuide[] = [
  {
    slug: "mattresses",
    title: "Mattresses and box springs",
    why: "Few charities take used mattresses, mostly because of bedbugs and the rules on reselling used bedding.",
    law: "Since November 2022, Massachusetts bans mattresses and box springs from the trash. They have to be recycled.",
    phrases: ["mattress", "mattresses", "box spring", "box springs", "futon"],
    categories: [],
    steps: [
      {
        title: "Buying a new one? Ask the store",
        body: "Many mattress stores take the old one away for recycling when they deliver the new one. Ask before you buy.",
      },
      {
        title: "In Boston, book a free curbside pickup",
        body: "The city picks up mattresses and box springs for free, by appointment. Buildings with seven or more units aren't covered, so ask your property manager.",
        href: "https://www.boston.gov/departments/public-works/mattress-recycling",
        link: "Book on boston.gov",
      },
      {
        title: "Anywhere else, ask your town",
        body: "Most towns run a mattress pickup or take them at the transfer station, often for a fee. Search your town's public works page for \u201cmattress.\u201d",
      },
    ],
  },
  {
    slug: "worn-clothes",
    title: "Torn, stained or worn-out clothes and linens",
    why: "Thrift stores can only sell clothes in good shape, so they turn away anything torn, stained or stretched out.",
    law: "Since November 2022, Massachusetts bans clothing, shoes, linens and other textiles from the trash.",
    lawHref: "https://www.mass.gov/guides/massdep-textile-recovery",
    phrases: ["torn", "stained", "ripped", "worn out", "worn-out", "rags", "holes"],
    categories: ["textiles-worn"],
    steps: [
      {
        title: "Use a textile recycling bin",
        body: "Many donation bins take clothes, shoes, towels and sheets in any condition, as long as they're clean and dry. What can't be worn again becomes rags and insulation.",
        href: "/search?q=torn+clothes",
        link: "Find bins that take worn items",
      },
      {
        title: "Keep them dry",
        body: "Bag worn items and tie the bag shut. A wet bag can spoil everything else in the bin.",
      },
      {
        title: "Only the ruined ones go in the trash",
        body: "Wet or moldy items, and anything soaked in oil, paint or chemicals, can't be recycled.",
      },
    ],
  },
  {
    slug: "electronics",
    title: "TVs, computers and other electronics",
    why: "Most charities stopped taking electronics because broken ones cost them money to recycle.",
    law: "Massachusetts bans old tube TVs and monitors, the deep boxy kind, from the trash.",
    phrases: ["tv", "tvs", "television", "televisions", "computer", "computers", "laptop", "laptops", "monitor", "monitors", "printer", "printers", "phone", "phones"],
    categories: ["electronics"],
    steps: [
      {
        title: "Wipe your data first",
        body: "Sign out of your accounts, do a factory reset on phones, tablets and computers, and take out any memory cards.",
      },
      {
        title: "Try an electronics store",
        body: "Many electronics stores take old devices, chargers and cables for recycling. TVs and monitors sometimes cost a fee, so call first.",
      },
      {
        title: "Check your town's drop-off",
        body: "Most transfer stations take electronics, some for a fee, and many towns hold collection days a few times a year.",
      },
    ],
  },
  {
    slug: "appliances",
    title: "Fridges, washers and other large appliances",
    why: "Charities rarely have the trucks or space for them, and can't test that they work.",
    law: "Massachusetts bans large appliances from the trash.",
    phrases: ["fridge", "fridges", "refrigerator", "refrigerators", "freezer", "washer", "washing machine", "dryer", "stove", "oven", "dishwasher", "air conditioner", "air conditioners"],
    categories: ["appliances"],
    steps: [
      {
        title: "Ask for haul-away with a new one",
        body: "Stores delivering a new appliance will often take the old one away, sometimes for a small fee.",
      },
      {
        title: "Book your town's appliance pickup",
        body: "Most towns pick up large appliances by appointment, often with a sticker fee. Fridges, freezers and air conditioners need their refrigerant removed first, which the town or a licensed hauler handles.",
      },
      {
        title: "Call a scrap metal recycler",
        body: "Washers, dryers and stoves are mostly steel. Some scrap yards take them for free.",
      },
    ],
  },
  {
    slug: "baby-gear",
    title: "Car seats, cribs and other baby gear",
    why: "Charities can't pass on car seats that are expired, have been in a crash or are missing parts, or cribs that don't meet today's safety rules, like drop-side cribs.",
    phrases: ["car seat", "car seats", "crib", "cribs", "booster seat"],
    categories: ["baby-gear"],
    steps: [
      {
        title: "Check for recalls",
        body: "Before giving any baby item away, look up the brand and model. Car seats are listed at nhtsa.gov, other baby gear at cpsc.gov.",
        href: "https://www.nhtsa.gov/recalls",
        link: "Look up a car seat",
      },
      {
        title: "Watch for trade-in events",
        body: "Some big stores run car seat trade-in events a few times a year and give a coupon for each old seat.",
      },
      {
        title: "Make it unusable before it goes out",
        body: "Cut the straps and write \u201cexpired, do not use\u201d on the shell, so no one picks it up from the curb.",
      },
    ],
  },
  {
    slug: "furniture",
    title: "Worn or broken furniture",
    why: "Furniture banks need pieces that are sturdy and clean, with no rips, stains or pet hair, because they go straight into people's homes.",
    phrases: [],
    categories: ["furniture"],
    steps: [
      {
        title: "Give it away directly",
        body: "Neighbors often want what a charity can't take. Post it on a local Buy Nothing group, Facebook Marketplace or the free section of Craigslist.",
      },
      {
        title: "Book a bulk item pickup",
        body: "Most towns pick up furniture with the regular trash, by appointment. In Boston, call 311 or request one in the BOS:311 app.",
      },
      {
        title: "Mattresses are different",
        body: "Mattresses and box springs can't go out with bulk trash in Massachusetts.",
        href: "/nobody-takes-it#mattresses",
        link: "What to do with a mattress",
      },
    ],
  },
  {
    slug: "paint-chemicals",
    title: "Paint, cleaners and chemicals",
    why: "Opened or partly used chemicals are hard to pass on safely, so almost no one takes them.",
    phrases: ["paint", "chemicals", "motor oil", "propane", "pesticide", "pesticides", "solvent", "solvents", "stain"],
    categories: ["cleaning-supplies"],
    steps: [
      {
        title: "Latex paint: let it dry out",
        body: "Water-based paint isn't hazardous. Leave the lid off or stir in kitty litter until it's solid, then put the can in the trash with the lid off.",
      },
      {
        title: "Oil-based paint, solvents and pesticides: hazardous waste day",
        body: "Bring them to your town's household hazardous waste collection. Most towns hold a few each year.",
      },
      {
        title: "Unopened cleaning supplies can still help",
        body: "Shelters and pantries take sealed cleaning supplies.",
        href: "/search?q=cleaning+supplies",
        link: "Find places that take them",
      },
    ],
  },
  {
    slug: "food",
    title: "Opened, homemade or expired food",
    why: "Food banks can only hand out food that's sealed and labeled, so opened packages and home cooking can't go.",
    phrases: ["opened", "expired", "leftovers", "homemade", "home cooked"],
    categories: ["food"],
    steps: [
      {
        title: "Check what kind of date it is",
        body: "\u201cBest by\u201d dates are about quality, not safety. Some pantries take canned and dry food a little past them, so ask.",
      },
      {
        title: "Try a community fridge",
        body: "Community fridges and Buy Nothing groups can sometimes take food a pantry can't. Each fridge posts its own rules.",
        href: "/search?q=community+fridge",
        link: "Find community fridges",
      },
      {
        title: "Compost the rest",
        body: "Many towns have food scrap drop-off or curbside compost. Boston has free drop-off bins around the city.",
      },
    ],
  },
  {
    slug: "books",
    title: "Old textbooks, encyclopedias and damaged books",
    why: "Book sales can't sell outdated textbooks, encyclopedias, or books with water damage, mold or missing pages.",
    law: "Massachusetts bans recyclable paper from the trash.",
    phrases: ["encyclopedia", "encyclopedias", "textbook", "textbooks", "old books", "damaged books"],
    categories: ["books"],
    steps: [
      {
        title: "Recycle them with paper",
        body: "Most curbside recycling takes paperbacks. For hardcovers, tear off the cover and recycle the pages.",
      },
      {
        title: "Still readable? Try a Little Free Library",
        body: "Neighborhood book boxes take a few books in good shape at a time.",
      },
    ],
  },
];

export const DISPOSAL_BY_SLUG = new Map(DISPOSAL.map((g) => [g.slug, g]));

const CLOTHING = new Set(["clothing", "linens", "shoes"]);

/** The guide for a search, if one fits: a phrase in the query first, then the
 *  categories it matched. A search for clothing in worn condition gets the
 *  worn-clothes guide. */
export function disposalGuideFor(query: string, categories: string[], condition?: string | null): DisposalGuide | null {
  const q = ` ${withoutDeniedFlaws(query).toLowerCase().replace(/[^a-z0-9 -]+/g, " ").replace(/\s+/g, " ")} `;
  for (const g of DISPOSAL) {
    if (g.phrases.some((p) => q.includes(` ${p} `))) return g;
  }
  const withParents = (slug: string) => [slug, ...ancestors(slug)];
  if (condition === "worn" && categories.some((c) => withParents(c).some((s) => CLOTHING.has(s)))) {
    return DISPOSAL_BY_SLUG.get("worn-clothes")!;
  }
  for (const g of DISPOSAL) {
    if (categories.some((c) => withParents(c).some((s) => g.categories.includes(s)))) return g;
  }
  return null;
}
