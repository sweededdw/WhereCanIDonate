// The files in the home page filing cabinet, front to back. One line per page:
// add an entry here and it shows up as a file. Previews use each page's own
// heading and opening line, so keep them in step if a page's copy changes.

export type CabinetColor = "navy" | "marigold" | "white" | "sky" | "mist";

export type CabinetFile = {
  /** Short page name on the folder tab. Keep it under about 20 characters. */
  title: string;
  /** The page it opens: an existing route. */
  href: string;
  color: CabinetColor;
  preview: { heading: string; line: string; image?: { src: string; alt: string } };
  /**
   * Decoration, all from public/items (Fluent Emoji, MIT). `tab` sits on the
   * folder tab; `stickers` (two or three) are stuck on the folder at an angle;
   * `stamp` is a short word in a rubber-stamp outline. Purely visual.
   */
  art: { tab: string; stickers: string[]; stamp: string };
  /**
   * A personal slot: 0 shows the visitor's latest search, 1 the one before
   * (src/lib/recent.ts), in place of this entry. Until they've searched, this
   * entry shows as written.
   */
  personal?: 0 | 1;
};

export const CABINET: CabinetFile[] = [
  { title: "Needed now", href: "/needed-now", color: "marigold", preview: { heading: "Needed now", line: "What local groups say they\u2019re short on, in their own words." }, art: { tab: "megaphone", stickers: ["socks", "canned_food", "coat"], stamp: "Urgent" } },
  { title: "Categories", href: "/categories", color: "navy", preview: { heading: "Browse everything you can give", line: "Open a category to see what\u2019s in it. Tap an item to find places near you that take it." }, art: { tab: "card_index_dividers", stickers: ["t-shirt", "books", "soccer_ball"], stamp: "A to Z" } },
  { title: "Seasonal drives", href: "/drives", color: "white", preview: { heading: "Seasonal drives", line: "Some of the best places to give only collect for a few weeks a year." }, art: { tab: "spiral_calendar", stickers: ["snowflake", "wrapped_gift", "gloves"], stamp: "Seasonal" } },
  { title: "Nobody takes it", href: "/nobody-takes-it", color: "sky", preview: { heading: "When nobody takes it", line: "Some things are too worn, too big or too risky for a charity to pass on. Here\u2019s where they can go instead." }, art: { tab: "recycling_symbol", stickers: ["battery", "wastebasket", "recycling_symbol"], stamp: "Plan B" } },
  { title: "Suggest a place", href: "/suggest", color: "mist", preview: { heading: "Suggest a place", line: "Know a pantry, shelter, thrift store or drive that takes donations? Tell us what you know." }, art: { tab: "light_bulb", stickers: ["round_pushpin", "memo", "light_bulb"], stamp: "Tip us" } },
  { title: "Furniture, Boston", href: "/donate/furniture/boston", color: "navy", preview: { heading: "Where to donate furniture in Boston", line: "Places in and around Boston that take furniture. Check what each one turns away before you go." }, art: { tab: "couch_and_lamp", stickers: ["couch_and_lamp", "chair", "bed"], stamp: "Boston" }, personal: 0 },
  { title: "Books, Cambridge", href: "/donate/books/cambridge", color: "white", preview: { heading: "Where to donate books in Cambridge", line: "Places in and around Cambridge that take books. Check what each one turns away before you go." }, art: { tab: "open_book", stickers: ["books", "graduation_cap", "open_book"], stamp: "Cambridge" }, personal: 1 },
];
