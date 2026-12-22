// Turns ../data/boston-seed.csv into src/data/locations.json.
// Run with: npm run seed
//
// Coordinates below are approximate (hand-placed from the street address) until
// we geocode at import time with Mapbox or Google, as the build plan describes.
// "precision" says how much to trust the pin:
//   address  - placed from a street address
//   town     - no address on file; pin is the town center
//   region   - statewide / metro-wide service; distance is not meaningful

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const csvPath = resolve(here, "../../data/boston-seed.csv");
const outPath = resolve(here, "../src/data/locations.json");

// Keyed by location_name from the CSV.
const overrides = {
  "St. Francis House": {
    lat: 42.352, lng: -71.0627, precision: "address",
    hours: [1, 3, 4].map((d) => ({ day: d, opens: "08:00", closes: "14:00" })),
    hoursNote: "Drop-off hours as reported; not confirmed.",
  },
  "Rosie's Place": { lat: 42.3344, lng: -71.0766, precision: "address" },
  "Haley House": { lat: 42.346, lng: -71.0738, precision: "address" },
  "Pine Street Inn": { lat: 42.3425, lng: -71.065, precision: "town" },
  "Dress for Success Boston": { lat: 42.3527, lng: -71.1196, precision: "address" },
  "Second Chances bins": { lat: 42.3875, lng: -71.0995, precision: "town" },
  "Goodwill - Commonwealth Ave": { lat: 42.3524, lng: -71.1184, precision: "address" },
  "Textile drop-off bins": { lat: 42.3601, lng: -71.0589, precision: "town" },
  "Giving Factory + drop-off sites": { lat: 42.3601, lng: -71.0589, precision: "town" },
  "Room to Grow Boston": { lat: 42.3601, lng: -71.0589, precision: "town" },
  "Catie's Closet Distribution Center": { lat: 42.6704, lng: -71.3023, precision: "address" },
  "150+ drop-off sites (Anton's/Jordan's/Rockland Trust)": { lat: 42.3601, lng: -71.0589, precision: "region" },
  "More Than Words Boston": { lat: 42.3446, lng: -71.0637, precision: "address" },
  "BBBSF pickup": { lat: 42.357, lng: -71.053, precision: "address" },
  "Prison Book Program": { lat: 42.26, lng: -71.013, precision: "town" },
  "GBFB (hub)": { lat: 42.3601, lng: -71.0589, precision: "region" },
  "Project SOUP pantry": { lat: 42.387, lng: -71.086, precision: "address" },
  "Food For Free": { lat: 42.37, lng: -71.101, precision: "address" },
  "East End House": { lat: 42.37, lng: -71.08, precision: "address" },
  "Fridge in the Square": { lat: 42.372, lng: -71.118, precision: "address" },
  "Coast fridge": { lat: 42.362, lng: -71.104, precision: "address" },
  "Bridge Fridge": { lat: 42.364, lng: -71.096, precision: "address" },
  "Union Square fridge": { lat: 42.378, lng: -71.094, precision: "address" },
  "Winter Hill fridge": { lat: 42.393, lng: -71.095, precision: "address" },
  "Lovin' Spoonfuls": { lat: 42.3601, lng: -71.0589, precision: "region" },
  "ReStore West Roxbury": { lat: 42.277, lng: -71.162, precision: "address" },
  "SVdP pickup": { lat: 42.3601, lng: -71.0589, precision: "region" },
  "New Life Furniture Bank": { lat: 42.3601, lng: -71.0589, precision: "region" },
  "Household Goods": { lat: 42.467, lng: -71.43, precision: "address" },
  "Thrift Shop of Boston": { lat: 42.287, lng: -71.129, precision: "town" },
  ReSupply: { lat: 42.3601, lng: -71.0589, precision: "region" },
  "Reuse Center": { lat: 42.333, lng: -71.096, precision: "address" },
  "Bikes Not Bombs": { lat: 42.31, lng: -71.11, precision: "town" },
  REquipment: { lat: 42.3601, lng: -71.0589, precision: "region" },
  "Dignity Matters": { lat: 42.269, lng: -71.617, precision: "town" },
};

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((f) => f.trim() !== ""));
}

const list = (s) => (s ? s.split(";").map((x) => x.trim()).filter(Boolean) : []);
const slugify = (s) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const [header, ...body] = parseCsv(readFileSync(csvPath, "utf8"));
const seen = new Set();
const missing = [];

const locations = body.map((cells) => {
  const r = Object.fromEntries(header.map((h, i) => [h, (cells[i] ?? "").trim()]));
  const o = overrides[r.location_name];
  if (!o) missing.push(r.location_name);

  let id = slugify(r.location_name === r.org_name ? r.org_name : `${r.org_name} ${r.location_name}`);
  if (id.length > 60) id = slugify(r.org_name);
  while (seen.has(id)) id += "-2";
  seen.add(id);

  const [from, to] = r.seasonal_window ? r.seasonal_window.split("/") : [];

  return {
    id,
    orgName: r.org_name,
    orgType: r.org_type,
    name: r.location_name,
    address: r.address || null,
    cities: list(r.city),
    categories: list(r.categories),
    doesNotAccept: list(r.does_not_accept),
    minCondition: r.min_condition || "used",
    methods: list(r.methods),
    phone: r.phone || null,
    email: r.contact_email || null,
    season: from ? { from, to } : null,
    notes: r.notes || null,
    verified: r.verified === "yes",
    lastVerified: null,
    lat: o?.lat ?? 42.3601,
    lng: o?.lng ?? -71.0589,
    precision: o?.precision ?? "region",
    hours: o?.hours ?? [],
    hoursNote: o?.hoursNote ?? null,
  };
});

writeFileSync(outPath, JSON.stringify(locations, null, 2) + "\n");
console.log(`Wrote ${locations.length} locations to src/data/locations.json`);
if (missing.length) console.warn(`No coordinates for: ${missing.join(", ")}`);
