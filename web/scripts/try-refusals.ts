// Spot-check the "Won't take" curation: npx tsx scripts/try-refusals.ts
import { LOCATIONS } from "../src/lib/search";
import { curateRefusals } from "../src/lib/refusals";

const picks = [
  LOCATIONS.find((l) => l.name.includes("Allston/Brighton")),
  LOCATIONS.find((l) => l.season),
  LOCATIONS.find((l) => l.methods.includes("bin")),
  LOCATIONS.find((l) => l.categories.includes("furniture")),
].filter(Boolean);
for (const l of picks) {
  const r = curateRefusals(l!, "winter coat", ["outerwear"]);
  console.log(`\n${l!.orgName} — ${l!.name}\n  raw ${l!.doesNotAccept.length}, dropped ${r.dropped}`);
  console.log("  conditions:", r.conditions);
  console.log("  items:", r.items.slice(0, 12).join(" | "), r.items.length > 12 ? `(+${r.items.length - 12})` : "");
}
const avg = (f: (n: number) => number) => (LOCATIONS.reduce((n, l) => n + f(curateRefusals(l).items.length), 0) / LOCATIONS.length).toFixed(1);
console.log(`\naverage listed items per place: ${avg((n) => n)} (was ${(LOCATIONS.reduce((n, l) => n + l.doesNotAccept.length, 0) / LOCATIONS.length).toFixed(1)})`);
