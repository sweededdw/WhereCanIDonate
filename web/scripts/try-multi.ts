// Does one search handle several items? npx tsx scripts/try-multi.ts
import { search, matchCategories } from "../src/lib/search";
import { lookupZip } from "../src/lib/places";
const origin = lookupZip("02139")!;
for (const q of ["couch", "crib", "couch, crib", "couch and crib", "winter coat, canned food, bike"]) {
  const m = matchCategories(q);
  const r = search({ q, origin, condition: null, methods: [], openNow: false, now: null });
  console.log(q.padEnd(32), "direct:", m.direct.join(",").padEnd(40), "nearby:", r.nearby.length, "understood:", r.understood);
}
