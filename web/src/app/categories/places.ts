import { search } from "@/lib/search";
import { itemQuery } from "@/data/taxonomy";

/**
 * How many places in the dataset take this item, anywhere in the metro area.
 * Item buttons are only clickable when this is above zero, so a button never
 * leads to an empty search. As the dataset grows, items switch on by themselves.
 */
export function placeCount(item: string) {
  const r = search({
    q: itemQuery(item),
    origin: null,
    condition: null,
    methods: [],
    openNow: false,
    now: null, // no clock in server components; seasonal drives still count
  });
  return r.nearby.length + r.regional.length;
}
