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
  { slug: "clothing-adult", name: "Adult clothing", parent: "clothing", aliases: ["hoodies", "shorts", "shirt", "shirts", "t-shirt", "jeans", "pants", "sweater", "sweaters", "hoodie", "dress", "dresses", "skirt", "pajamas", "mens clothes", "womens clothes"] },
  { slug: "clothing-professional", name: "Professional clothing", parent: "clothing-adult", aliases: ["suit", "suits", "blazer", "dress shirt", "tie", "ties", "interview clothes", "work clothes", "business attire"] },
  { slug: "clothing-kids", name: "Kids' clothing", parent: "clothing", aliases: ["kids clothes", "kids clothing", "children's clothes", "childrens clothes", "boys clothes", "girls clothes"] },
  { slug: "clothing-baby", name: "Baby clothing", parent: "clothing-kids", aliases: ["onesie", "onesies", "baby clothes", "sleepers", "infant clothes"] },
  { slug: "outerwear", name: "Coats and winter wear", parent: "clothing", aliases: ["coat", "coats", "winter coat", "jacket", "jackets", "ski jacket", "ski jackets", "ski pants", "ski gloves", "ski mittens", "ski hats", "parka", "snow pants", "snowsuit", "gloves", "mittens", "hats", "scarves", "scarf"] },
  { slug: "shoes", name: "Shoes", parent: "clothing", aliases: ["shoe", "sneakers", "boots", "hiking boots", "hiking shoes", "sandals", "cleats", "heels"] },
  { slug: "bags", name: "Bags and purses", parent: "clothing", aliases: ["work bags", "bag", "purse", "purses", "handbag", "backpack", "backpacks", "tote"] },
  { slug: "athletic-wear", name: "Athletic wear", parent: "clothing", aliases: ["workout clothes", "gym clothes", "leggings", "sportswear"] },
  { slug: "underwear-new", name: "New underwear and socks", parent: "clothing", aliases: ["underwear", "socks", "bras", "bra", "boxers", "briefs"] },
  { slug: "textiles-worn", name: "Worn-out textiles", parent: "clothing", aliases: ["torn clothes", "stained clothes", "rags", "old sheets", "worn out", "textiles", "fabric scraps"] },

  // Babies and kids
  { slug: "baby-gear", name: "Baby gear", parent: null, aliases: ["bathtubs", "nursing pillows", "stroller", "strollers", "crib", "cribs", "car seat", "car seats", "high chair", "baby carrier", "bassinet", "pack n play", "baby monitor", "baby bottles"] },
  { slug: "toys", name: "Toys", parent: null, aliases: ["building blocks", "playing cards", "chess sets", "toy", "lego", "legos", "dolls", "action figures", "board games", "puzzles", "games", "stuffed animals", "stuffed animal"] },
  { slug: "school-supplies", name: "School supplies", parent: null, aliases: ["folders", "highlighters", "erasers", "rulers", "scissors", "staplers", "glue sticks", "lunchboxes", "whiteboards", "flashcards", "maps", "globes", "bulletin board supplies", "notebooks", "pencils", "pens", "binders", "crayons", "markers", "calculator", "school supplies"] },

  // Books
  { slug: "books", name: "Books", parent: null, aliases: ["book", "novels", "nonfiction", "cookbooks", "hardcovers", "hardcover", "library"] },
  { slug: "books-kids", name: "Children's books", parent: "books", aliases: ["kids books", "children's books", "picture books", "chapter books"] },
  { slug: "books-paperback", name: "Paperbacks", parent: "books", aliases: ["paperback", "paperbacks"] },
  { slug: "textbooks", name: "Textbooks", parent: "books", aliases: ["workbooks", "dictionaries", "textbook", "college books", "sat prep", "study guides"] },

  // Food
  { slug: "food", name: "Food", parent: null, aliases: ["food", "groceries", "pantry items"] },
  { slug: "food-nonperishable", name: "Canned and dry food", parent: "food", aliases: ["canned tuna", "canned chicken", "canned meat", "canned fish", "lentils", "oatmeal", "flour", "sugar", "cooking oil", "granola bars", "crackers", "applesauce", "juice boxes", "coffee", "tea", "bottled water", "snacks", "canned food", "canned goods", "cans", "pasta", "rice", "cereal", "peanut butter", "beans", "soup", "nonperishable", "non-perishable", "dry goods"] },
  { slug: "food-fresh", name: "Fresh food", parent: "food", aliases: ["bakery surplus", "produce", "vegetables", "fruit", "eggs", "bread", "milk", "garden produce", "leftovers"] },
  { slug: "raw-meat-frozen", name: "Frozen raw meat", parent: "food", aliases: ["meat", "frozen meat", "chicken", "turkey"] },
  { slug: "food-business-surplus", name: "Business food surplus", parent: "food", aliases: ["restaurant surplus", "catering leftovers", "grocery surplus", "farm surplus"] },

  // Household
  { slug: "household", name: "Household goods", parent: null, aliases: ["household", "household items", "housewares", "home goods"] },
  // Decor is its own child so "lamps" does not match every furniture bank.
  { slug: "decor", name: "Home decor", parent: "household", aliases: ["frames", "picture frames", "vases", "holiday decorations", "decor", "lamps", "lamp", "rugs", "mirrors", "artwork", "candles", "baskets"] },
  { slug: "furniture", name: "Furniture", parent: "household", aliases: ["bookshelves", "couch", "couches", "sofa", "sofas", "table", "tables", "chair", "chairs", "desk", "desks", "dresser", "dressers", "bed frame", "bookshelf", "bookcase", "nightstand", "mattress"] },
  { slug: "kitchen", name: "Kitchenware", parent: "household", aliases: ["water bottles", "knives", "pots", "pans", "dishes", "plates", "glasses", "silverware", "utensils", "cookware"] },
  { slug: "linens", name: "Linens", parent: "household", aliases: ["new pillows", "sheets", "towels", "blankets", "blanket", "comforter", "comforters", "curtains", "bedding"] },
  { slug: "small-appliances", name: "Small appliances", parent: "household", aliases: ["microwave", "toaster", "coffee maker", "blender", "slow cooker", "fan", "vacuum"] },
  { slug: "appliances", name: "Large appliances", parent: "household", aliases: ["fridge", "refrigerator", "stove", "washer", "dryer", "dishwasher", "appliance"] },
  { slug: "electronics", name: "Electronics", parent: null, aliases: ["desktops", "mice", "routers", "smartphones", "chargers", "headphones", "cameras", "e-readers", "flat-screen tvs", "projectors", "controllers", "laptop", "laptops", "computer", "computers", "tablet", "phone", "tv", "television", "monitor", "printer", "speakers"] },
  { slug: "building-materials", name: "Building materials", parent: null, aliases: ["lumber", "wood", "tile", "flooring", "doors", "windows", "cabinets", "sink", "paint", "light fixtures"] },

  // Hygiene
  { slug: "toiletries", name: "Toiletries", parent: null, aliases: ["conditioner", "toothbrushes", "floss", "shaving cream", "brushes", "combs", "textured-hair products", "toilet paper", "tissues", "sunscreen", "lip balm", "unused makeup", "makeup", "hand warmers", "ponchos", "toiletries", "soap", "shampoo", "toothpaste", "toothbrush", "deodorant", "lotion", "razors", "hygiene"] },
  { slug: "menstrual-products", name: "Period products", parent: "toiletries", aliases: ["liners", "pads", "tampons", "period products", "menstrual"] },

  // Other
  { slug: "bicycles", name: "Bikes", parent: null, aliases: ["bike", "bikes", "bicycle", "bicycles"] },
  { slug: "sporting-goods", name: "Sports equipment", parent: null, aliases: ["jerseys", "scooters", "sports", "sports equipment", "sports gear", "balls", "athletic equipment"] },
  // One per sport, so "lacrosse" finds places that take lacrosse gear. A place
  // that takes sports equipment in general matches all of them.
  { slug: "baseball-softball", name: "Baseball and softball gear", parent: "sporting-goods", aliases: ["baseball", "softball", "baseball equipment", "softball equipment", "bats", "baseball bats", "softball bats", "baseball gloves", "softball gloves", "mitts", "batting helmets", "catchers gear", "baseballs", "softballs"] },
  { slug: "basketball", name: "Basketball gear", parent: "sporting-goods", aliases: ["basketball", "basketballs", "basketball hoop", "basketball hoops", "basketball shoes"] },
  { slug: "football", name: "Football gear", parent: "sporting-goods", aliases: ["football", "footballs", "football helmets", "shoulder pads", "football pads", "football cleats"] },
  { slug: "hockey", name: "Hockey gear", parent: "sporting-goods", aliases: ["hockey", "ice hockey", "field hockey", "hockey sticks", "hockey skates", "hockey pads", "hockey bags", "hockey helmets", "goalie equipment", "goalie pads", "pucks"] },
  { slug: "lacrosse", name: "Lacrosse gear", parent: "sporting-goods", aliases: ["lacrosse", "lacrosse sticks", "lacrosse helmets", "lacrosse pads", "lacrosse balls"] },
  { slug: "soccer", name: "Soccer gear", parent: "sporting-goods", aliases: ["soccer", "soccer balls", "shin guards", "soccer cleats", "soccer goals"] },
  { slug: "volleyball", name: "Volleyball gear", parent: "sporting-goods", aliases: ["volleyball", "volleyballs", "volleyball nets"] },
  { slug: "tennis", name: "Tennis and racket sports", parent: "sporting-goods", aliases: ["tennis", "tennis rackets", "tennis racket", "tennis racquets", "tennis balls", "racquets", "rackets", "pickleball paddles", "badminton"] },
  { slug: "golf", name: "Golf gear", parent: "sporting-goods", aliases: ["golf", "golf clubs", "golf club", "golf bags", "golf balls"] },
  { slug: "winter-sports", name: "Skiing and snowboarding", parent: "sporting-goods", aliases: ["skis", "skiing", "ski boots", "ski poles", "ski helmets", "snowboards", "snowboard", "snowboarding", "snowboard boots"] },
  { slug: "skating", name: "Skates and skateboards", parent: "sporting-goods", aliases: ["skates", "ice skates", "figure skates", "roller skates", "rollerblades", "skateboards", "skateboard"] },
  { slug: "fitness", name: "Fitness equipment", parent: "sporting-goods", aliases: ["dumbbells", "free weights", "weights", "kettlebells", "resistance bands", "yoga mats", "weight benches", "treadmills", "exercise bikes", "exercise equipment", "fitness equipment", "jump ropes"] },
  { slug: "boating", name: "Boating and paddling gear", parent: "sporting-goods", aliases: ["boating", "paddling", "sailing", "kayaking", "life jackets", "life vests", "personal flotation devices", "pfds", "paddles", "kayak paddles", "sails", "sailing gear", "sailing equipment", "boating equipment", "wetsuits"] },
  { slug: "instruments", name: "Musical instruments", parent: null, aliases: ["woodwinds", "amps", "music stands", "microphones", "strings", "reeds", "instrument", "guitar", "piano", "keyboard", "violin", "drums", "trumpet", "ukulele"] },
  { slug: "medical-equipment", name: "Medical equipment", parent: null, aliases: ["wheelchair", "wheelchairs", "walker", "walkers", "crutches", "cane", "shower chair", "hospital bed"] },

  // Added for full taxonomy coverage. Most have no listings yet; searches for
  // them show an honest "no places yet" with a suggest-a-place prompt.
  { slug: "formalwear", name: "Formal wear", parent: "clothing-adult", aliases: ["tuxedos", "wedding gowns", "prom dresses", "bridesmaid dresses", "formal dresses"] },
  { slug: "uniforms", name: "Uniforms and workwear", parent: "clothing", aliases: ["scrubs", "school uniforms", "steel-toe boots", "chef coats", "uniforms", "workwear"] },
  { slug: "accessories", name: "Accessories", parent: "clothing", aliases: ["belts", "wallets", "jewelry", "watches", "sunglasses", "umbrellas"] },
  // Top-level on purpose: sacred texts need a place that asks for them (a genizah, a
  // congregation), so a general book taker should not come up for "siddurim".
  { slug: "religious-books", name: "Religious books", parent: null, aliases: ["siddurim", "siddur", "chumashim", "haggadot", "bibles", "prayer books", "religious books"] },
  { slug: "media", name: "Movies, music and games", parent: null, aliases: ["dvds", "blu-rays", "cds", "vinyl", "records", "audiobooks", "video games", "magazines", "sheet music"] },
  { slug: "baby-supplies", name: "Diapers and baby supplies", parent: null, aliases: ["diapers", "wipes", "unexpired formula", "formula", "baby food", "bibs"] },
  { slug: "arts-crafts", name: "Arts and crafts", parent: null, aliases: ["canvases", "yarn", "fabric", "beads", "sewing machines", "art supplies", "craft supplies"] },
  { slug: "outdoor-gear", name: "Camping and outdoor gear", parent: "sporting-goods", aliases: ["tents", "sleeping bags", "camping gear", "camping", "hiking", "hiking gear", "coolers", "fishing gear", "fishing rods", "backpacking gear"] },
  { slug: "tools", name: "Tools", parent: "building-materials", aliases: ["tools", "hammers", "drills", "saws", "screwdrivers", "ladders", "toolboxes", "power tools"] },
  { slug: "garden", name: "Garden supplies", parent: null, aliases: ["shovels", "rakes", "hoses", "seeds", "soil", "lawn mowers", "flower pots", "planters", "garden tools", "gardening tools", "gardening"] },
  { slug: "cleaning-supplies", name: "Cleaning supplies", parent: null, aliases: ["cleaning supplies", "laundry detergent", "detergent", "dish soap", "disinfectant", "sponges", "trash bags", "brooms", "mops"] },
  { slug: "medical-supplies", name: "Medical supplies", parent: null, aliases: ["bandages", "first-aid kits", "first aid", "masks", "thermometers", "unopened adult diapers", "adult diapers", "incontinence"] },
  { slug: "vision-hearing", name: "Eyeglasses and hearing aids", parent: null, aliases: ["eyeglasses", "glasses frames", "hearing aids", "reading glasses"] },
  { slug: "pet-supplies", name: "Pet supplies", parent: null, aliases: ["pet food", "dog food", "cat food", "treats", "litter", "leashes", "collars", "crates", "pet beds", "bowls", "scratching posts", "newspaper", "old towels"] },
  { slug: "gift-cards", name: "Gift cards", parent: null, aliases: ["gift cards", "gas gift cards", "pharmacy gift cards", "restaurant gift cards", "rideshare gift cards", "grocery gift cards"] },
];

export const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

// Words that mean the whole category rather than one item in it. A category's
// own name always counts. Search uses these to tell "furniture" (show every
// place that takes any furniture) from "couch" (show only places that take
// furniture in general or name couches), and the research import uses them to
// tell "we take furniture" from "we take office desks".
export const BROAD_ALIASES: Record<string, string[]> = {
  clothing: ["clothes", "clothing", "apparel", "garments"],
  "clothing-adult": ["mens clothes", "womens clothes"],
  "clothing-professional": ["interview clothes", "work clothes", "business attire"],
  "clothing-kids": ["kids clothes", "kids clothing", "children's clothes", "childrens clothes", "boys clothes", "girls clothes"],
  "clothing-baby": ["baby clothes", "infant clothes"],
  "athletic-wear": ["workout clothes", "gym clothes", "sportswear"],
  "textiles-worn": ["textiles", "rags", "torn clothes", "stained clothes", "worn out"],
  toys: ["toy"],
  books: ["book"],
  food: ["food", "groceries", "pantry items"],
  "food-nonperishable": ["canned food", "canned goods", "nonperishable", "non-perishable", "dry goods"],
  household: ["household", "household items", "housewares", "home goods"],
  decor: ["decor"],
  linens: ["bedding"],
  appliances: ["appliance"],
  toiletries: ["toiletries", "hygiene"],
  "menstrual-products": ["period products", "menstrual"],
  bicycles: ["bike", "bikes", "bicycle", "bicycles"],
  "sporting-goods": ["sports", "sports equipment", "sports gear", "athletic equipment"],
  "baseball-softball": ["baseball", "softball", "baseball equipment", "softball equipment"],
  basketball: ["basketball"],
  football: ["football"],
  hockey: ["hockey", "ice hockey", "field hockey"],
  lacrosse: ["lacrosse"],
  soccer: ["soccer"],
  volleyball: ["volleyball"],
  tennis: ["tennis"],
  golf: ["golf"],
  "winter-sports": ["skiing", "snowboarding"],
  skating: ["skates"],
  fitness: ["fitness equipment", "exercise equipment"],
  boating: ["boating equipment", "sailing equipment", "sailing gear"],
  instruments: ["instrument"],
  uniforms: ["uniforms", "workwear"],
  "religious-books": ["religious books"],
  "arts-crafts": ["art supplies", "craft supplies"],
  "outdoor-gear": ["camping gear", "camping", "hiking", "hiking gear"],
  tools: ["tools"],
  garden: ["gardening"],
  "cleaning-supplies": ["cleaning supplies"],
  "gift-cards": ["gift cards"],
};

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
