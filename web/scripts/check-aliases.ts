// Lists alias phrases that more than one category claims: npx tsx scripts/check-aliases.ts
import { CATEGORIES } from "../src/lib/categories";
import { tokens } from "../src/lib/search";
const seen = new Map<string, string[]>();
for (const c of CATEGORIES) for (const a of [c.name, ...c.aliases]) {
  const k = tokens(a).join(" ");
  seen.set(k, [...(seen.get(k) ?? []), c.slug]);
}
for (const [k, v] of seen) if (new Set(v).size > 1) console.log(k.padEnd(24), [...new Set(v)].join(", "));
