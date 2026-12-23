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
};

export const CABINET: CabinetFile[] = [
  { title: "Needed now", href: "/needed-now", color: "marigold", preview: { heading: "Needed now", line: "What local groups say they\u2019re short on, in their own words." } },
  { title: "Categories", href: "/categories", color: "navy", preview: { heading: "Browse everything you can give", line: "Open a category to see what\u2019s in it. Tap an item to find places near you that take it." } },
  { title: "Seasonal drives", href: "/drives", color: "white", preview: { heading: "Seasonal drives", line: "Some of the best places to give only collect for a few weeks a year." } },
  { title: "Nobody takes it", href: "/nobody-takes-it", color: "sky", preview: { heading: "When nobody takes it", line: "Some things are too worn, too big or too risky for a charity to pass on. Here\u2019s where they can go instead." } },
  { title: "Suggest a place", href: "/suggest", color: "mist", preview: { heading: "Suggest a place", line: "Know a pantry, shelter, thrift store or drive that takes donations? Tell us what you know." } },
  { title: "Furniture, Boston", href: "/donate/furniture/boston", color: "navy", preview: { heading: "Where to donate furniture in Boston", line: "Places in and around Boston that take furniture. Check what each one turns away before you go." } },
  { title: "Books, Cambridge", href: "/donate/books/cambridge", color: "white", preview: { heading: "Where to donate books in Cambridge", line: "Places in and around Cambridge that take books. Check what each one turns away before you go." } },
];
