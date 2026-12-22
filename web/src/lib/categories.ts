// Category tree for v1. Mirrors data/item-taxonomy.md; becomes the
// `categories` + `item_aliases` tables in Supabase.

export type Category = {
  slug: string;
  name: string;
  parent: string | null;
  aliases: string[];
};

export const CATEGORIES: Category[] = [
  // Clothing
  { slug: "clothing", name: "Clothing", parent: null, aliases: ["clothes", "clothing", "apparel", "garments"] },
  { slug: "clothing-adult", name: "Adult clothing", parent: "clothing", aliases: ["shirt", "shirts", "t-shirt", "jeans", "pants", "sweater", "sweaters", "hoodie", "dress", "dresses", "skirt", "pajamas", "mens clothes", "womens clothes"] },
  { slug: "clothing-professional", name: "Professional clothing", parent: "clothing-adult", aliases: ["suit", "suits", "blazer", "dress shirt", "tie", "ties", "interview clothes", "work clothes", "business attire"] },
  { slug: "clothing-kids", name: "Kids' clothing", parent: "clothing", aliases: ["kids clothes", "kids clothing", "children's clothes", "childrens clothes", "boys clothes", "girls clothes"] },
  { slug: "clothing-baby", name: "Baby clothing", parent: "clothing-kids", aliases: ["onesie", "onesies", "baby clothes", "sleepers", "infant clothes"] },
  { slug: "outerwear", name: "Coats and winter wear", parent: "clothing", aliases: ["coat", "coats", "winter coat", "jacket", "jackets", "parka", "snow pants", "snowsuit", "gloves", "mittens", "hats", "scarves", "scarf"] },
  { slug: "shoes", name: "Shoes", parent: "clothing", aliases: ["shoe", "sneakers", "boots", "sandals", "cleats", "heels"] },
  { slug: "bags", name: "Bags and purses", parent: "clothing", aliases: ["bag", "purse", "purses", "handbag", "backpack", "backpacks", "tote"] },
  { slug: "athletic-wear", name: "Athletic wear", parent: "clothing", aliases: ["workout clothes", "gym clothes", "leggings", "sportswear"] },
  { slug: "underwear-new", name: "New underwear and socks", parent: "clothing", aliases: ["underwear", "socks", "bras", "bra", "boxers", "briefs"] },
  { slug: "textiles-worn", name: "Worn-out textiles", parent: "clothing", aliases: ["torn clothes", "stained clothes", "rags", "old sheets", "worn out", "textiles", "fabric scraps"] },

  // Babies and kids
  { slug: "baby-gear", name: "Baby gear", parent: null, aliases: ["stroller", "strollers", "crib", "cribs", "car seat", "car seats", "high chair", "baby carrier", "bassinet", "pack n play", "baby monitor", "bottles"] },
  { slug: "toys", name: "Toys", parent: null, aliases: ["toy", "lego", "legos", "dolls", "action figures", "board games", "puzzles", "games", "stuffed animals", "stuffed animal"] },
  { slug: "school-supplies", name: "School supplies", parent: null, aliases: ["notebooks", "pencils", "pens", "binders", "crayons", "markers", "calculator", "school supplies"] },

  // Books
  { slug: "books", name: "Books", parent: null, aliases: ["book", "novels", "nonfiction", "cookbooks", "hardcovers", "hardcover", "library"] },
  { slug: "books-kids", name: "Children's books", parent: "books", aliases: ["kids books", "children's books", "picture books", "chapter books"] },
  { slug: "books-paperback", name: "Paperbacks", parent: "books", aliases: ["paperback", "paperbacks"] },
  { slug: "textbooks", name: "Textbooks", parent: "books", aliases: ["textbook", "college books", "sat prep", "study guides"] },

  // Food
  { slug: "food", name: "Food", parent: null, aliases: ["food", "groceries", "pantry items"] },
  { slug: "food-nonperishable", name: "Canned and dry food", parent: "food", aliases: ["canned food", "canned goods", "cans", "pasta", "rice", "cereal", "peanut butter", "beans", "soup", "nonperishable", "non-perishable", "dry goods"] },
  { slug: "food-fresh", name: "Fresh food", parent: "food", aliases: ["produce", "vegetables", "fruit", "eggs", "bread", "milk", "garden produce", "leftovers"] },
  { slug: "raw-meat-frozen", name: "Frozen raw meat", parent: "food", aliases: ["meat", "frozen meat", "chicken", "turkey"] },
  { slug: "food-business-surplus", name: "Business food surplus", parent: "food", aliases: ["restaurant surplus", "catering leftovers", "grocery surplus", "farm surplus"] },

  // Household
  { slug: "household", name: "Household goods", parent: null, aliases: ["household", "housewares", "home goods", "decor", "lamps", "lamp", "rugs", "mirrors"] },
  { slug: "furniture", name: "Furniture", parent: "household", aliases: ["couch", "couches", "sofa", "sofas", "table", "tables", "chair", "chairs", "desk", "desks", "dresser", "dressers", "bed frame", "bookshelf", "bookcase", "nightstand", "mattress"] },
  { slug: "kitchen", name: "Kitchenware", parent: "household", aliases: ["pots", "pans", "dishes", "plates", "glasses", "silverware", "utensils", "cookware"] },
  { slug: "linens", name: "Linens", parent: "household", aliases: ["sheets", "towels", "blankets", "blanket", "comforter", "comforters", "curtains", "bedding"] },
  { slug: "small-appliances", name: "Small appliances", parent: "household", aliases: ["microwave", "toaster", "coffee maker", "blender", "slow cooker", "fan", "vacuum"] },
  { slug: "appliances", name: "Large appliances", parent: "household", aliases: ["fridge", "refrigerator", "stove", "washer", "dryer", "dishwasher", "appliance"] },
  { slug: "electronics", name: "Electronics", parent: null, aliases: ["laptop", "laptops", "computer", "computers", "tablet", "phone", "tv", "television", "monitor", "printer", "speakers"] },
  { slug: "building-materials", name: "Building materials", parent: null, aliases: ["lumber", "wood", "tile", "flooring", "doors", "windows", "cabinets", "sink", "paint", "light fixtures", "tools"] },

  // Hygiene
  { slug: "toiletries", name: "Toiletries", parent: null, aliases: ["toiletries", "soap", "shampoo", "toothpaste", "toothbrush", "deodorant", "lotion", "razors", "hygiene"] },
  { slug: "menstrual-products", name: "Period products", parent: "toiletries", aliases: ["pads", "tampons", "period products", "menstrual"] },

  // Other
  { slug: "bicycles", name: "Bikes", parent: null, aliases: ["bike", "bikes", "bicycle", "bicycles"] },
  { slug: "sporting-goods", name: "Sports equipment", parent: null, aliases: ["sports", "sports equipment", "balls", "bats", "skates", "skis", "golf clubs", "tennis racket", "weights"] },
  { slug: "instruments", name: "Musical instruments", parent: null, aliases: ["instrument", "guitar", "piano", "keyboard", "violin", "drums", "trumpet", "ukulele"] },
  { slug: "medical-equipment", name: "Medical equipment", parent: null, aliases: ["wheelchair", "wheelchairs", "walker", "walkers", "crutches", "cane", "shower chair", "hospital bed"] },
];

export const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

export function categoryName(slug: string) {
  return CATEGORY_BY_SLUG.get(slug)?.name ?? slug.replace(/-/g, " ");
}

export function ancestors(slug: string): string[] {
  const out: string[] = [];
  let cur = CATEGORY_BY_SLUG.get(slug)?.parent;
  while (cur) {
    out.push(cur);
    cur = CATEGORY_BY_SLUG.get(cur)?.parent ?? null;
  }
  return out;
}

export function descendants(slug: string): string[] {
  const kids = CATEGORIES.filter((c) => c.parent === slug).map((c) => c.slug);
  return kids.flatMap((k) => [k, ...descendants(k)]);
}

// Groups shown on the home page "browse" section.
export const BROWSE_GROUPS: { label: string; query: string; examples: string }[] = [
  { label: "Clothing", query: "clothes", examples: "Everyday, professional, kids'" },
  { label: "Winter coats", query: "winter coat", examples: "Coats, boots, gloves, hats" },
  { label: "Baby gear", query: "baby gear", examples: "Strollers, cribs, car seats" },
  { label: "Books", query: "books", examples: "Novels, kids' books, paperbacks" },
  { label: "Food", query: "canned food", examples: "Pantries, community fridges" },
  { label: "Furniture", query: "couch", examples: "Couches, dressers, tables" },
  { label: "Household", query: "kitchen", examples: "Dishes, linens, appliances" },
  { label: "Toiletries", query: "toiletries", examples: "Soap, period products" },
  { label: "Bikes", query: "bike", examples: "Adult and kids' bikes" },
  { label: "Building materials", query: "lumber", examples: "Doors, tile, cabinets" },
  { label: "Medical equipment", query: "wheelchair", examples: "Wheelchairs, walkers" },
  { label: "Worn-out textiles", query: "torn clothes", examples: "Stained or torn fabric" },
];

// "Most needed this winter" — the Urgent rows from item-taxonomy.md.
export const URGENT: { item: string; why: string; query: string }[] = [
  { item: "Winter coats, boots, gloves and hats", why: "In season through March. The kids' coat drive ends Jan 9.", query: "winter coat" },
  { item: "New socks and underwear", why: "Shelters can't take used ones, so only new ones help.", query: "socks" },
  { item: "Period products and toiletries", why: "Needed year-round and can't be bought with SNAP.", query: "period products" },
  { item: "Blankets and sleeping bags", why: "Winter outreach teams hand these out nightly.", query: "blankets" },
];
