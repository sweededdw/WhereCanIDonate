# WhereCanIDonate.com: web app

Local prototype of the site described in [../BUILD_PLAN.md](../BUILD_PLAN.md).

## Run it

```bash
cd web
npm install        # also copies MapLibre's map worker into public/
npm run seed       # ../data/boston-seed.csv → src/data/locations.json
npm run dev        # http://localhost:3000
```

The site plan, wireframes, architecture and publishing steps are at **http://localhost:3000/workup** (local only).

## Pages

| Route | What it is |
|---|---|
| `/` | “I have ___ near ___” search, most-needed items, the active coat drive |
| `/search` | Results list and map, with condition, how-to-give and open-now filters |
| `/places/[id]` | One listing: takes, won't take, condition, hours, report a problem |
| `/donate/[category]/[town]` | Pages built for search engines, e.g. `/donate/books/cambridge` |
| `/categories` | The full item taxonomy |
| `/drives` | Seasonal drives and the yearly calendar |
| `/suggest` | Suggest a place (saves nothing yet) |
| `/admin` | Verification queue. Only in `next dev`; 404 in production |
| `/workup` | Site plan and launch steps. Only in `next dev`; 404 in production |

## Where things live

- `scripts/import-seed.mjs`: CSV import. Map coordinates are placed by hand in this file until geocoding is set up.
- `src/lib/categories.ts`: category tree and search aliases (“sofa” → furniture).
- `src/lib/search.ts`: matching, won't-take rules, condition, distance, open now.
- `src/lib/places.ts`: ZIP centroids and towns.
- `scripts/try-search.ts`: quick check of search results (`npx tsx scripts/try-search.ts`).

## Not wired up yet

The forms save nothing, data is a JSON file rather than Supabase, and only one listing has hours. `/workup` lists everything that's stubbed and the steps to go live (GitHub → Supabase → Vercel → domain).
