// The things a visitor can pick on the front page: the item pile and the
// category buttons both read this list, so adding an item takes one entry.
//
// Icons are Microsoft Fluent Emoji (MIT, see public/items/LICENSE), saved as
// public/items/<icon>.png.
//
// `query` is how the item is matched against places. It is run through the
// same matcher as the site's text search (src/lib/search.ts), so it should be
// a phrase that src/lib/categories.ts knows, such as "winter coat" or "bike".

export type ItemCategoryId = "clothing" | "sports" | "home" | "books-toys" | "electronics" | "other";

export type DonationItem = {
  /** Used in the URL: /find?items=t-shirt,soccer-ball */
  id: string;
  name: string;
  category: ItemCategoryId;
  /** File name in public/items, without .png. */
  icon: string;
  query: string;
  /** Set when places only take this item in one condition (shelters take new socks only). */
  condition?: "new";
  /** One short line shown under the item where there is room. */
  note?: string;
  /** Round items roll in the pile; everything else is a rounded box. */
  shape?: "ball" | "box";
  /** Shown in the smaller pile on phones. Every item is always in the button grid. */
  onPhones?: boolean;
};

export const ITEM_CATEGORIES: { id: ItemCategoryId; name: string }[] = [
  { id: "clothing", name: "Clothing" },
  { id: "sports", name: "Sports" },
  { id: "home", name: "Home" },
  { id: "books-toys", name: "Books and toys" },
  { id: "electronics", name: "Electronics" },
  { id: "other", name: "Other" },
];

export const ITEMS: DonationItem[] = [
  { id: "t-shirt", name: "T-shirt", category: "clothing", icon: "t-shirt", query: "t-shirt", onPhones: true },
  { id: "jeans", name: "Jeans", category: "clothing", icon: "jeans", query: "jeans" },
  { id: "dress", name: "Dress", category: "clothing", icon: "dress", query: "dress" },
  { id: "coat", name: "Winter coat", category: "clothing", icon: "coat", query: "winter coat", onPhones: true },
  { id: "socks", name: "Socks", category: "clothing", icon: "socks", query: "socks", condition: "new", note: "New only" },
  { id: "gloves", name: "Gloves", category: "clothing", icon: "gloves", query: "gloves" },
  { id: "scarf", name: "Scarf", category: "clothing", icon: "scarf", query: "scarf" },
  { id: "sneakers", name: "Sneakers", category: "clothing", icon: "running_shoe", query: "sneakers", onPhones: true },

  { id: "soccer-ball", name: "Soccer ball", category: "sports", icon: "soccer_ball", query: "soccer ball", shape: "ball", onPhones: true },
  { id: "basketball", name: "Basketball", category: "sports", icon: "basketball", query: "basketball", shape: "ball", onPhones: true },
  { id: "baseball", name: "Baseball gear", category: "sports", icon: "baseball", query: "baseball", shape: "ball" },
  { id: "tennis", name: "Tennis gear", category: "sports", icon: "tennis", query: "tennis", shape: "ball" },
  { id: "hockey", name: "Hockey gear", category: "sports", icon: "ice_hockey", query: "ice hockey" },
  { id: "bike", name: "Bike", category: "sports", icon: "bicycle", query: "bike" },

  { id: "couch", name: "Couch", category: "home", icon: "couch_and_lamp", query: "couch" },
  { id: "bed", name: "Bed frame", category: "home", icon: "bed", query: "bed frame" },
  { id: "chair", name: "Chair", category: "home", icon: "chair", query: "chair", onPhones: true },

  { id: "books", name: "Books", category: "books-toys", icon: "books", query: "books", onPhones: true },
  { id: "stuffed-animal", name: "Stuffed animal", category: "books-toys", icon: "teddy_bear", query: "stuffed animal", onPhones: true },
  { id: "puzzles", name: "Puzzles and games", category: "books-toys", icon: "puzzle_piece", query: "puzzles" },

  { id: "laptop", name: "Laptop", category: "electronics", icon: "laptop", query: "laptop", onPhones: true },
  { id: "phone", name: "Cell phone", category: "electronics", icon: "mobile_phone", query: "phone" },

  { id: "backpack", name: "Backpack", category: "other", icon: "backpack", query: "backpack" },
  { id: "guitar", name: "Guitar", category: "other", icon: "guitar", query: "guitar" },
  { id: "eyeglasses", name: "Eyeglasses", category: "other", icon: "glasses", query: "eyeglasses" },
  { id: "canned-food", name: "Canned food", category: "other", icon: "canned_food", query: "canned food", onPhones: true },
];

export const ITEM_BY_ID = new Map(ITEMS.map((i) => [i.id, i]));

export const itemIcon = (item: DonationItem) => `/items/${item.icon}.png`;

/**
 * Read item ids from a URL value. Accepts "t-shirt,soccer-ball", repeated
 * params (a plain form submit sends items=a&items=b), any case, and drops
 * unknown or repeated ids while keeping the order they were picked in.
 */
export function parseItemIds(raw: string | string[] | null | undefined): string[] {
  const parts = (Array.isArray(raw) ? raw : [raw ?? ""]).flatMap((v) => v.split(","));
  const out: string[] = [];
  for (const p of parts) {
    const id = p.trim().toLowerCase();
    if (ITEM_BY_ID.has(id) && !out.includes(id)) out.push(id);
  }
  return out;
}
