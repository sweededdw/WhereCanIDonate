import { search } from "../src/lib/search";
const origin = { lat: 42.3647, lng: -71.1042 };
for (const q of ["winter coat", "bag of kids clothes", "40 paperbacks", "hardcover books", "canned food", "couch", "stuffed animals", "torn stained shirts", "car seat", "magazines", "new socks", "laptop"]) {
  const r = search({ q, origin, condition: null, methods: [], openNow: false, now: new Date("2026-12-22T10:00:00") });
  console.log(`\n# ${q}  [${r.direct.join(",")}] cond=${r.condition}`);
  console.log("  near:", r.nearby.map(x => `${x.loc.orgName} ${x.miles?.toFixed(1)}`).join(" | "));
  console.log("  area:", r.regional.map(x => x.loc.orgName).join(" | "));
  console.log("  out :", r.ruledOut.map(x => `${x.loc.orgName}: ${x.reason}`).join(" | "));
}
