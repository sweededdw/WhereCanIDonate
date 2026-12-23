// Which item buttons on /categories/[slug] are switched off because no place
// in the dataset takes the item yet? Run from web/:
//   JITI_ALIAS='{"@":"'$PWD'/src"}' node_modules/.bin/jiti scripts/category-coverage.ts
import { matchCategories } from "../src/lib/search";
import { TAXONOMY, itemQuery } from "../src/data/taxonomy";
import { placeCount } from "../src/app/categories/places";

let live = 0;
let on = 0;
const off = new Map<string, string[]>(); // missing search category -> items
for (const c of TAXONOMY) {
  for (const g of c.groups) {
    if (g.status === "later") continue; // planned for a later phase
    for (const item of g.items) {
      live++;
      if (placeCount(item) > 0) { on++; continue; }
      const key = matchCategories(itemQuery(item)).direct.join("+") || "(not understood by search)";
      off.set(key, [...(off.get(key) ?? []), `${item} (${c.name})`]);
    }
  }
}
console.log(`${on} of ${live} items are clickable. ${live - on} are switched off:\n`);
for (const [key, items] of off) console.log(`${key}: ${items.join("; ")}`);
