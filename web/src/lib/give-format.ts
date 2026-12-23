// Small, client-safe formatting for the item finder. (src/lib/search.ts has
// the same labels but imports the whole dataset, so client code can't use it.)

import type { Method } from "./search";

export const METHOD_LABEL: Record<Method, string> = {
  drop_off: "Drop-off",
  bin: "Donation bin",
  appointment: "By appointment",
  free_pickup: "Free pickup",
  paid_pickup: "Paid pickup",
  mail: "Mail-in",
  drive: "Drive",
  fridge: "Community fridge",
};

export function fmtMiles(m: number | null) {
  if (m === null) return "";
  return m < 0.1 ? "< 0.1 mi" : m < 10 ? `${m.toFixed(1)} mi` : `${Math.round(m)} mi`;
}

export function fmtChecked(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** "How to give" in words: drop-off, bin, pickup... */
export function methodsLine(methods: Method[]) {
  return methods.map((m) => METHOD_LABEL[m]).join(" · ");
}
