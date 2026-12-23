// Everything a person might give, grouped for browsing.
// Source of truth for the wording and status: data/item-taxonomy.md.
// This drives /categories and /categories/[slug]. Search aliases live in
// src/lib/categories.ts; the two will merge when the tree moves to Supabase.

export type Status =
  | "now" // in the v1 dataset
  | "urgent" // in v1 and flagged as most needed right now
  | "later"; // planned; no listings yet

export type ItemGroup = {
  name: string;
  items: string[];
  status: Status;
  /** Shown to visitors under the group name. */
  note?: string;
  /**
   * Set when the items are kinds of thing rather than single items, such as
   * one sport each. The value lists what counts ("Bats, gloves, helmets"),
   * and the group is drawn as a set of tiles, each opening that search.
   */
  includes?: Record<string, string>;
};

export type BrowseCategory = {
  slug: string;
  name: string;
  /** One line under the page title. */
  blurb: string;
  /** Shown on the category button. */
  examples: string;
  /** "goods" are physical things; "other" is every other way to give. */
  kind: "goods" | "other";
  /** A rule that applies to the whole category. */
  rule?: string;
  groups: ItemGroup[];
};

export const TAXONOMY: BrowseCategory[] = [
  {
    slug: "clothing",
    name: "Clothing and accessories",
    blurb: "Everyday clothes, winter gear, workwear, shoes and accessories.",
    examples: "Coats, jeans, suits, shoes",
    kind: "goods",
    groups: [
      {
        name: "Who it's for",
        status: "now",
        items: ["Women's clothing", "Men's clothing", "Kids' clothing", "Baby clothes"],
        includes: {
          "Women's clothing": "Tops, pants, dresses, sweaters",
          "Men's clothing": "Shirts, pants, sweaters, jackets",
          "Kids' clothing": "Sizes 2T to teen",
          "Baby clothes": "Onesies and sleepers, newborn to 24 months",
        },
      },
      { name: "Everyday", status: "now", items: ["T-shirts", "Jeans", "Sweaters", "Hoodies", "Dresses", "Skirts", "Shorts", "Pajamas"] },
      { name: "Winter", status: "urgent", note: "In season through March. The kids' coat drive ends Jan 9.", items: ["Coats", "Snow pants", "Boots", "Gloves", "Hats", "Scarves"] },
      { name: "Professional", status: "now", items: ["Suits", "Blazers", "Dress shirts", "Ties", "Dress shoes", "Work bags"] },
      { name: "Formal", status: "now", note: "Prom drives run in late winter and spring.", items: ["Prom dresses", "Tuxedos", "Bridesmaid dresses", "Wedding gowns"] },
      { name: "Work and uniforms", status: "urgent", note: "Job-training programs want these.", items: ["Scrubs", "Steel-toe boots", "School uniforms", "Chef coats"] },
      { name: "New only", status: "urgent", note: "Shelters can't take used ones, so only new ones help. Some groups take gently used bras.", items: ["Underwear", "Socks", "Bras"] },
      { name: "Accessories", status: "now", items: ["Belts", "Purses", "Wallets", "Jewelry", "Watches", "Sunglasses", "Umbrellas"] },
      { name: "Shoes", status: "now", items: ["Sneakers", "Sandals", "Cleats", "Dance shoes"] },
    ],
  },
  {
    slug: "books-media",
    name: "Books and media",
    blurb: "Books for every age, textbooks, religious books, music and film.",
    examples: "Novels, kids' books, DVDs, vinyl",
    kind: "goods",
    groups: [
      { name: "Books", status: "now", items: ["Picture books", "Chapter books", "Novels", "Nonfiction", "Cookbooks", "Graphic novels", "Foreign-language books"] },
      { name: "Academic", status: "now", note: "Many places turn away older textbooks.", items: ["Recent textbooks", "SAT/ACT/AP prep books", "Workbooks", "Dictionaries"] },
      { name: "Religious", status: "urgent", note: "Some of these should be retired respectfully, not resold or recycled.", items: ["Siddurim", "Chumashim", "Haggadot", "Bibles"] },
      { name: "Media", status: "now", note: "Magazines are widely refused.", items: ["DVDs", "Blu-rays", "CDs", "Vinyl", "Audiobooks", "Video games", "Magazines", "Sheet music"] },
    ],
  },
  {
    slug: "school-office",
    name: "School and office supplies",
    blurb: "Supplies for students, classrooms and offices.",
    examples: "Backpacks, notebooks, calculators",
    kind: "goods",
    groups: [
      { name: "Basics", status: "now", note: "Need peaks in August, before school starts.", items: ["Backpacks", "Notebooks", "Binders", "Folders", "Pencils", "Pens", "Highlighters", "Erasers"] },
      { name: "Tools", status: "now", items: ["Calculators", "Rulers", "Scissors", "Staplers", "Glue sticks", "Lunchboxes", "Water bottles"] },
      { name: "Classroom", status: "now", items: ["Whiteboards", "Dry-erase markers", "Tissues", "Flashcards", "Maps", "Globes", "Bulletin board supplies"] },
      { name: "Office", status: "later", items: ["Printer paper", "Unopened ink", "Envelopes", "Desk organizers", "Filing cabinets"] },
    ],
  },
  {
    slug: "food",
    name: "Food and drink",
    blurb: "Groceries for pantries, community fridges and food rescue.",
    examples: "Canned goods, pasta, fresh produce",
    kind: "goods",
    rule: "Everything must be unopened and unexpired.",
    groups: [
      { name: "Protein", status: "now", items: ["Canned tuna", "Canned chicken", "Peanut butter", "Beans", "Lentils", "Shelf-stable milk"] },
      { name: "Staples", status: "now", items: ["Rice", "Pasta", "Cereal", "Oatmeal", "Flour", "Sugar", "Cooking oil"] },
      { name: "Canned and jarred", status: "now", items: ["Soup", "Canned vegetables", "Canned fruit", "Pasta sauce"] },
      { name: "Snacks and drinks", status: "now", items: ["Granola bars", "Crackers", "Applesauce", "Juice boxes", "Coffee", "Tea", "Bottled water"] },
      { name: "Special diets", status: "urgent", note: "Few pantries handle these, so it matters where they go.", items: ["Kosher food", "Halal food", "Gluten-free food", "Nut-free food", "Low-sodium food"] },
      { name: "Fresh", status: "now", note: "Only where accepted. Rules vary a lot from place to place.", items: ["Garden produce", "Bakery surplus", "Restaurant leftovers", "Catering leftovers"] },
      { name: "Holiday", status: "later", items: ["Thanksgiving boxes", "Frozen turkeys", "Matzah", "Passover food"] },
    ],
  },
  {
    slug: "hygiene",
    name: "Hygiene and personal care",
    blurb: "Toiletries, period products and everyday care items.",
    examples: "Soap, toothpaste, pads, razors",
    kind: "goods",
    groups: [
      { name: "Basics", status: "urgent", note: "Needed year-round and can't be bought with SNAP.", items: ["Soap", "Shampoo", "Conditioner", "Deodorant", "Toothbrushes", "Toothpaste", "Floss", "Lotion"] },
      { name: "Shaving and hair", status: "urgent", items: ["Razors", "Shaving cream", "Brushes", "Combs", "Hair ties", "Textured-hair products"] },
      { name: "Period products", status: "urgent", items: ["Pads", "Tampons", "Liners", "Menstrual cups"] },
      { name: "Other", status: "now", note: "Shelters differ on hotel-size toiletries.", items: ["Toilet paper", "Tissues", "Wipes", "Sunscreen", "Lip balm", "Unused makeup", "Hotel toiletries"] },
    ],
  },
  {
    slug: "babies-kids",
    name: "Babies and kids",
    blurb: "Diapers, formula, baby gear, baby clothes and maternity items.",
    examples: "Diapers, strollers, onesies",
    kind: "goods",
    groups: [
      { name: "Supplies", status: "urgent", note: "Diapers and wipes can't be bought with SNAP.", items: ["Diapers", "Wipes", "Unexpired formula", "Baby food", "Baby bottles", "Bibs"] },
      { name: "Gear", status: "now", note: "Car seats and cribs often have to be new, for safety.", items: ["Strollers", "High chairs", "Baby carriers", "Bathtubs", "Baby monitors", "Current-standard cribs"] },
      { name: "Clothing", status: "now", items: ["Onesies", "Sleepers", "Baby shoes", "Baby blankets"] },
      { name: "Maternity", status: "urgent", items: ["Maternity clothes", "Nursing pillows", "Nursing pads"] },
    ],
  },
  {
    slug: "toys-games",
    name: "Toys, games and hobbies",
    blurb: "Toys, board games, craft supplies and collections.",
    examples: "LEGO, puzzles, yarn, crayons",
    kind: "goods",
    groups: [
      { name: "Toys", status: "now", note: "Stuffed animals usually have to be new.", items: ["LEGO", "Dolls", "Action figures", "Toy cars", "Building blocks", "New stuffed animals"] },
      { name: "Games", status: "now", items: ["Board games", "Puzzles", "Playing cards", "Chess sets", "Game consoles", "Controllers"] },
      { name: "Arts and crafts", status: "now", items: ["Crayons", "Paint", "Canvases", "Yarn", "Fabric", "Beads", "Sewing machines"] },
      { name: "Collectibles", status: "later", items: ["Baseball cards", "Comics", "Stamps", "Coins", "Model trains"] },
    ],
  },
  {
    slug: "sports-outdoors",
    name: "Sports and outdoors",
    blurb: "Gear for each sport, fitness equipment, bikes and camping gear.",
    examples: "Baseball, hockey, bikes, tents",
    kind: "goods",
    groups: [
      {
        name: "Team sports",
        status: "now",
        items: ["Baseball and softball", "Basketball", "Football", "Hockey", "Lacrosse", "Soccer", "Volleyball"],
        includes: {
          "Baseball and softball": "Bats, gloves, helmets, balls",
          Basketball: "Balls, hoops, shoes",
          Football: "Helmets, pads, cleats, balls",
          Hockey: "Sticks, skates, pads, goalie gear",
          Lacrosse: "Sticks, helmets, pads, balls",
          Soccer: "Balls, shin guards, cleats",
          Volleyball: "Balls, nets",
        },
      },
      {
        name: "Individual sports",
        status: "now",
        items: ["Tennis and racket sports", "Golf", "Skiing and snowboarding", "Skates and skateboards"],
        includes: {
          "Tennis and racket sports": "Rackets, balls, pickleball paddles",
          Golf: "Clubs, bags, balls",
          "Skiing and snowboarding": "Skis, snowboards, boots, helmets",
          "Skates and skateboards": "Ice skates, roller skates, skateboards",
        },
      },
      { name: "Fitness", status: "now", note: "Large equipment is hard to place.", items: ["Dumbbells", "Kettlebells", "Resistance bands", "Yoga mats", "Weight benches", "Treadmills"] },
      {
        name: "Outdoors",
        status: "now",
        note: "Sleeping bags and tents are needed for winter outreach.",
        items: ["Bikes", "Camping gear", "Boating and paddling", "Fishing gear"],
        includes: {
          Bikes: "Kids' and adult bikes, helmets, locks, parts",
          "Camping gear": "Tents, sleeping bags, coolers",
          "Boating and paddling": "Life jackets, paddles, sails",
          "Fishing gear": "Rods, reels, tackle",
        },
      },
    ],
  },
  {
    slug: "electronics",
    name: "Electronics",
    blurb: "Computers, phones, audio gear and other devices.",
    examples: "Laptops, phones, monitors, TVs",
    kind: "goods",
    groups: [
      { name: "Computers", status: "now", items: ["Laptops", "Desktops", "Tablets", "Monitors", "Keyboards", "Mice", "Printers", "Routers"] },
      { name: "Phones and audio", status: "now", items: ["Smartphones", "Chargers", "Headphones", "Speakers"] },
      { name: "Other", status: "now", items: ["Cameras", "E-readers", "Graphing calculators", "Flat-screen TVs", "Projectors"] },
    ],
  },
  {
    slug: "furniture-household",
    name: "Furniture and household",
    blurb: "Furniture, kitchenware, appliances, linens and cleaning supplies.",
    examples: "Couches, dishes, lamps, sheets",
    kind: "goods",
    groups: [
      { name: "Furniture", status: "now", items: ["Couches", "Tables", "Chairs", "Desks", "Dressers", "Bed frames", "Bookshelves", "Nightstands"] },
      { name: "Kitchen", status: "now", items: ["Pots", "Pans", "Dishes", "Glasses", "Utensils", "Knives", "Food containers"] },
      { name: "Small appliances", status: "now", items: ["Microwaves", "Toasters", "Coffee makers", "Blenders", "Slow cookers", "Fans"] },
      { name: "Large appliances", status: "now", items: ["Refrigerators", "Stoves", "Washers", "Dryers"] },
      { name: "Linens", status: "now", note: "Blankets are in high demand over winter.", items: ["Sheets", "Blankets", "Comforters", "Towels", "New pillows", "Curtains"] },
      { name: "Decor", status: "now", items: ["Lamps", "Rugs", "Mirrors", "Frames", "Vases", "Holiday decorations"] },
      { name: "Cleaning", status: "urgent", note: "Families moving out of shelters need these.", items: ["Laundry detergent", "Dish soap", "Disinfectant", "Sponges", "Trash bags", "Brooms", "Vacuums"] },
    ],
  },
  {
    slug: "medical",
    name: "Medical and accessibility",
    blurb: "Mobility equipment, glasses, hearing aids and unopened supplies.",
    examples: "Wheelchairs, walkers, eyeglasses",
    kind: "goods",
    groups: [
      { name: "Mobility", status: "now", items: ["Wheelchairs", "Walkers", "Canes", "Crutches", "Shower chairs"] },
      { name: "Vision and hearing", status: "now", items: ["Eyeglasses", "Hearing aids"] },
      { name: "Supplies", status: "urgent", note: "Costly for the people who need them, and rarely donated.", items: ["Bandages", "First-aid kits", "Masks", "Medical gloves", "Thermometers", "Unopened adult diapers"] },
    ],
  },
  {
    slug: "tools-garden",
    name: "Tools, building and garden",
    blurb: "Hand and power tools, building materials and yard equipment.",
    examples: "Drills, lumber, rakes, mowers",
    kind: "goods",
    groups: [
      { name: "Tools", status: "now", items: ["Hammers", "Drills", "Saws", "Screwdrivers", "Ladders", "Toolboxes"] },
      { name: "Materials", status: "now", items: ["Lumber", "Tile", "Flooring", "Unopened paint", "Doors", "Windows", "Cabinets", "Sinks", "Light fixtures"] },
      { name: "Garden", status: "now", note: "Demand peaks in spring.", items: ["Shovels", "Rakes", "Hoses", "Pots", "Seeds", "Soil", "Lawn mowers"] },
    ],
  },
  {
    slug: "pets",
    name: "Pet supplies",
    blurb: "Food, gear and bedding for animal shelters and pet-food pantries.",
    examples: "Pet food, crates, old towels",
    kind: "goods",
    groups: [
      { name: "Food and care", status: "now", items: ["Unopened pet food", "Treats", "Litter", "Pet shampoo", "Puppy pads"] },
      { name: "Gear", status: "now", items: ["Leashes", "Collars", "Crates", "Pet beds", "Bowls", "Pet toys", "Scratching posts"] },
      { name: "For shelters", status: "now", note: "A good home for linens that charities turn away.", items: ["Old towels", "Old blankets", "Newspaper"] },
    ],
  },
  {
    slug: "music-performance",
    name: "Music and performance",
    blurb: "Instruments, music gear and theater items.",
    examples: "Guitars, violins, amps",
    kind: "goods",
    groups: [
      {
        name: "Instruments",
        status: "now",
        note: "Acoustic pianos are hard to place. Call ahead.",
        items: ["Guitars and string instruments", "Pianos and keyboards", "Brass instruments", "Woodwinds", "Drums and percussion"],
        includes: {
          "Guitars and string instruments": "Guitars, violins, cellos, ukuleles",
          "Pianos and keyboards": "Digital keyboards, pianos",
          "Brass instruments": "Trumpets, trombones, horns",
          Woodwinds: "Flutes, clarinets, saxophones",
          "Drums and percussion": "Drum kits, hand drums, xylophones",
        },
      },
      { name: "Gear", status: "now", items: ["Amps", "Music stands", "Microphones", "Strings", "Reeds"] },
      { name: "Theater", status: "later", items: ["Costumes", "Props", "Dancewear", "Stage lighting"] },
    ],
  },
  {
    slug: "vehicles",
    name: "Vehicles",
    blurb: "Cars, boats and other vehicles, running or not.",
    examples: "Cars, motorcycles, boats, RVs",
    kind: "goods",
    groups: [
      { name: "Vehicles", status: "later", note: "Works differently from other donations: the title is transferred and there's tax paperwork.", items: ["Cars", "Trucks", "Motorcycles", "Boats", "RVs", "Trailers", "Usable parts"] },
    ],
  },
  {
    slug: "kits",
    name: "Themed kits",
    blurb: "Bundles you put together yourself for a specific need.",
    examples: "Outreach kits, new-apartment kits",
    kind: "other",
    groups: [
      { name: "Homeless outreach", status: "urgent", note: "Winter is when these matter most.", items: ["Socks", "Hand warmers", "Snacks", "Hygiene items", "Ponchos"] },
      { name: "New apartment", status: "urgent", note: "For people moving out of a shelter.", items: ["Dishes", "Sheets", "Towels", "Shower curtain", "Cleaning supplies"] },
      { name: "Foster care", status: "later", items: ["Duffel bag", "Pajamas", "Blanket", "Stuffed animal", "Toiletries"] },
      { name: "Hospital", status: "later", note: "Hospitals usually need items to be new.", items: ["Coloring books", "Puzzles", "Fuzzy socks", "Phone chargers"] },
      { name: "Military care packages", status: "later", items: ["Snacks", "Coffee", "Socks", "Letters"] },
      { name: "Disaster relief", status: "later", items: ["Flashlights", "Batteries", "Water", "Tarps", "First-aid kits"] },
      { name: "Birthday", status: "later", items: ["Cake mix", "Candles", "Decorations", "A wrapped gift"] },
    ],
  },
  {
    slug: "money",
    name: "Money and money equivalents",
    blurb: "Cash, gift cards, assets and points.",
    examples: "Gift cards, cash, airline miles",
    kind: "other",
    rule: "We never handle money. These will link to each organization's own giving page.",
    groups: [
      { name: "Gift cards", status: "urgent", note: "Small, easy to hand over, and useful when a place can't take goods.", items: ["Grocery gift cards", "Gas gift cards", "Pharmacy gift cards", "Restaurant gift cards", "Clothing gift cards"] },
      { name: "Cash", status: "later", items: ["One-time gifts", "Monthly gifts", "Matching gifts", "Spare change"] },
      { name: "Assets", status: "later", items: ["Stock", "Crypto", "Real estate", "Life insurance benefits"] },
      { name: "Points and passes", status: "later", items: ["Airline miles", "Hotel points", "Transit passes", "Event tickets", "Museum passes"] },
      { name: "Raffle and auction items", status: "later", items: ["Gift baskets", "Signed memorabilia", "Vacation stays", "Restaurant experiences"] },
    ],
  },
  {
    slug: "body-health",
    name: "Body and health",
    blurb: "Giving that comes from you, through official medical programs.",
    examples: "Blood, hair, breast milk",
    kind: "other",
    rule: "These will link to the official programs only. We don't give medical advice.",
    groups: [
      { name: "Body and health", status: "later", items: ["Blood", "Platelets", "Plasma", "Bone marrow or stem cells", "Hair", "Breast milk", "Organ donor registration"] },
    ],
  },
  {
    slug: "time-skills-space",
    name: "Time, skills and space",
    blurb: "Volunteering, professional skills and places you can lend.",
    examples: "Tutoring, driving, event rooms",
    kind: "other",
    groups: [
      { name: "Skills", status: "later", items: ["Tutoring", "Coaching", "Web design", "Photography", "Translation", "Tax help", "Legal work", "Haircuts", "Repairs"] },
      { name: "Time", status: "later", items: ["Meal delivery", "Driving", "Mentoring", "Sorting donations", "Visiting seniors"] },
      { name: "Space", status: "later", items: ["Event rooms", "Storage", "Parking lots", "Garden plots", "Ad space"] },
    ],
  },
];

export const TAXONOMY_BY_SLUG = new Map(TAXONOMY.map((c) => [c.slug, c]));

export function itemCount(c: BrowseCategory) {
  return c.groups.reduce((n, g) => n + g.items.length, 0);
}

/** True when at least one group is flagged as most needed right now. */
export function hasUrgent(c: BrowseCategory) {
  return c.groups.some((g) => g.status === "urgent");
}

/** True when nothing in the category has listings yet. */
export function isComingLater(c: BrowseCategory) {
  return c.groups.every((g) => g.status === "later");
}

// Words that describe condition, not the thing itself. Dropped from the
// search query so "Unopened pet food" searches for "pet food".
const QUALIFIERS = /^(new|unopened|unexpired|unused|old|recent|current-standard|usable|a)\s+/i;

/** The search text for an item, e.g. "New stuffed animals" -> "stuffed animals". */
export function itemQuery(label: string) {
  return label.replace(QUALIFIERS, "").toLowerCase();
}

export function searchHref(query: string) {
  return `/search?q=${encodeURIComponent(query)}`;
}
