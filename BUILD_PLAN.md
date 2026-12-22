# WhereCanIDonate.com — Build Plan

**Goal:** One place where someone types *"I have a bag of kids' clothes / a couch / 40 paperbacks / canned food"* plus their ZIP code and gets a list of nearby places that will actually take it: where to go, when they're open, and what they reject.

**Launch market:** Boston metro (Boston, Cambridge, Somerville, Brookline, Newton, Quincy, Medford, Arlington, Watertown, Waltham, and nearby towns). We'll add other metros later using the same pipeline.

Last updated: 2026-12-22

---

## 1. Research: Boston metro donation landscape

Organizations are grouped by what they take. Details come from public sources of varying age. **Treat every row as unverified until someone has called or checked the org's own site.** The structured version is in [data/boston-seed.csv](data/boston-seed.csv).

### Clothing (adult)
| Org | Where | Notes |
|---|---|---|
| St. Francis House | 39 Boylston St, Boston | Takes regular and professional clothing. Drop-off reported Mon/Wed/Thu, 8am–2pm. Pickup available for large donations. Won't take kids' clothes, costumes, or used socks/underwear. 617-542-4211 |
| Rosie's Place | 889 Harrison Ave, Boston | Schedule drop-off ahead. Serves women. |
| Haley House | 23 Dartmouth St, Boston | Call ahead. |
| Pine Street Inn | Boston | **New** adult clothing and shoes only. Sends used professional clothing to St. Francis House. volunteer@pinestreetinn.org / 617-892-9184 |
| Dress for Success Boston | 989 Commonwealth Ave | Interview-quality suits and dresses only. |
| Second Chances | Bins in Arlington, Boston, Cambridge, Somerville, Medford | Adult and kids' clothing, shoes, outerwear, bags, athletic wear. |
| Goodwill (Morgan Memorial) | Several stores incl. 965 Comm Ave and South Boston | Broad intake. Proceeds fund job training. |
| Salvation Army | Statewide thrift stores | Clothing, books, furniture, stuffed animals. |
| City of Boston textile bins | Citywide | **Accepts worn, torn, and stained textiles** (wet/soiled items excluded). This is the "nobody else will take it" option. Some sites have closed, so check boston.gov. |

### Kids and baby
| Org | Where | Notes |
|---|---|---|
| Cradles to Crayons | Drop-off sites plus Giving Factory warehouse | Ages 0–12, new or like-new only. No stuffed animals, ride-on toys, or play structures. Mail-in option for clothing. |
| Room to Grow | Boston, appointment only | Baby/toddler items in like-new condition. Car seats, bottles, diapers, and stuffed animals must be new. Donate-by-mail bags available. |
| Catie's Closet | Dracut distribution center | Clothing, shoes, toiletries, school supplies for students. Mainly runs drives (outside the core metro). |
| Coats for Kids & Families (Anton's Cleaners) | 150+ sites: Anton's, Jordan's, Rockland Trust | **Seasonal: Oct 9, 2026 – Jan 9, 2027.** Gently used coats in all sizes. No rips, broken zippers, vests, or spring coats. |

### Books
| Org | Where | Notes |
|---|---|---|
| More Than Words | 242 E Berkeley St, Boston (also Waltham) | Youth-run bookstore. Most genres. No encyclopedias, magazines, or textbooks over ~10 years old. Mail-in accepted. |
| Big Brother Big Sister Foundation | Free home pickup across Greater Boston | Books and textbooks (no magazines or catalogs). Also clothing. |
| Prison Book Program | Quincy | **Paperbacks only**, good condition. Mail via Media Mail or drop off during volunteer sessions. |
| Friends of the Library groups | Per-town (e.g., Medford) | Each library has its own rules. Worth a per-town entry. |

### Food
| Org | Where | Notes |
|---|---|---|
| Greater Boston Food Bank | Hub for 600+ partner agencies | Best route is food drives, or giving directly to a partner pantry. Their Partner Agency Locator is the key data source. |
| Project SOUP | 165 Broadway, Somerville | Food pantry. |
| Food For Free | Cambridge | Food rescue and distribution. |
| East End House | 105 Spring St, Cambridge | Pantry. |
| Community fridges | Cambridge: 45 Mt Auburn St (Harvard Sq), 5 Callender St, 157 Windsor St. Somerville: 35 Prospect St, 36 Sewall St | Prefer produce, eggs, bread, beans over cooked meals. Locations are from 2021 and need re-checking. |
| Lovin' Spoonfuls | Statewide | **Business donors only** (grocers, farms, restaurants). Useful as a separate "for businesses" listing. |

### Furniture and household goods
| Org | Where | Notes |
|---|---|---|
| Habitat for Humanity ReStore | 1580 VFW Pkwy, West Roxbury | Furniture, appliances, building materials, household goods. Free pickup for large items. |
| St. Vincent de Paul | Statewide | Furniture pickup. 800-675-2882 |
| New Life Furniture Bank of MA | Metro area | Basic furniture for families leaving homelessness. |
| Household Goods Recycling Ministry | 530 Main St, Acton | Furniture and housewares, usable as-is. ~20 mi out. |
| Thrift Shop of Boston | Roslindale | Clothing, small appliances, electronics, furniture, linens, instruments, sporting goods. |
| ReSupply | Boston | **For-profit paid pickup** that routes items to charities. Label it clearly as a service, not a charity. |

### Building materials, bikes, medical, hygiene
| Org | Where | Notes |
|---|---|---|
| Boston Building Resources | 100 Terrace St, Roxbury | New or gently used building materials. Tax-deductible. 617-442-2262 |
| Bikes Not Bombs | Jamaica Plain, plus drives around the region | Bicycles. Suggested $20 donation per bike. |
| MRC REquipment | Statewide | Durable medical equipment (wheelchairs, etc.). |
| Dignity Matters | Westborough | Menstrual products and underwear. Prefers cash gifts. |

### Gaps to fill in Phase 0
- **Electronics and computers:** no confirmed nonprofit yet. Check Tech Goes Home, ReBoot-style programs, and Best Buy/Staples recycling.
- **Toiletries and general hygiene:** shelters (Pine Street, Rosie's Place) probably take new toiletries. Confirm.
- **Shoes, eyeglasses, sports equipment, instruments, pet supplies, mattresses:** not researched yet.
- **Friends of the Library rules** for each metro town.
- **Big Brother Big Sister** bin locations.

### Existing directories (competitors and data sources)
- **[City of Boston Zero Waste Directory](https://www.boston.gov/departments/public-works/bostons-zero-waste-directory)** (formerly the Circular Economy Directory PDF). This is the closest competitor and our best seed source. It is Boston-only, organized by org rather than by item, and has no hours, live status, or "won't accept" rules.
- **GBFB Partner Agency Locator:** the most complete list of food pantries.
- **211 National Data Platform:** has Search and Export APIs, but access goes through 211 orgs. Contact Mass 211 about a data-sharing agreement.
- **findhelp.org:** large human-services directory. Its API is partner-only.
- **Earth911:** recycling locator with a partner API (api.earth911.com). Good for the "recycle it instead" fallback.
- **Local guides:** GBH, Boston.com, and BostonMoms. Useful for discovery, but go stale quickly.

**Where we beat them:** search starts from the item rather than the org; we show explicit *won't accept* rules, a condition filter (new / like-new / worn), seasonal drives, pickup vs. drop-off vs. mail, and a visible "last verified" date on every listing.

---

## 2. Product scope

### MVP (v1)
1. **Search by item and location.** Type an item ("crib", "winter coat", "paperbacks") or pick a category, then give a ZIP code or share location. Results appear as a list plus a map, sorted by distance.
2. **Condition filter:** new / like-new / used / worn-out. Worn-out items route to textile bins or recycling.
3. **Filter by how to give:** drop-off, donation bin, appointment, free pickup, paid pickup, mail-in.
4. **Location pages:** accepts, does *not* accept, hours, appointment rules, contact, link to the org's own page, and a "last verified" date.
5. **"Open now" and seasonal drives**, with start and end dates (e.g., Coats for Kids).
6. **"Report a problem" button** on every listing (closed, wrong hours, no longer accepts X).
7. **"Suggest a location" form.**

### Later (v2+)
- "Current urgent needs" that orgs edit themselves through a claimed listing.
- Org accounts for claiming and editing listings.
- Donation receipt and tax-deduction info.
- Saved searches and alerts ("tell me when a coat drive opens near me").
- Business donor mode (food rescue, bulk furniture, office liquidation).
- Expansion to other metros.

### Item coverage roadmap

The full list of everything the site should eventually cover, with a status for each group, is in [data/item-taxonomy.md](data/item-taxonomy.md). It becomes the category tree in the database.

**Pulled into v1 as urgent** (high need now, or needed year-round and rarely donated):

| Item group | Why now |
|---|---|
| Winter warmth: coats, boots, gloves, hats, scarves, blankets, sleeping bags, hand warmers | In season through March. The kids' coat drive ends Jan 9, 2027. |
| New socks, underwear and bras | Shelters refuse used ones, so only new ones help. |
| Hygiene and period products | Needed year-round; SNAP benefits can't be used for them. |
| Diapers, wipes, formula, maternity items | Diapers and wipes can't be bought with SNAP. No maternity taker confirmed yet. |
| Special-diet food: kosher, halal, gluten-free, low-sodium | Few pantries handle these, so donors need pointing to the right one. |
| Cleaning supplies and move-in basics (dishes, sheets, towels) | Needed by families leaving shelters; pairs with furniture banks. |
| Adult incontinence and first-aid supplies | Costly for recipients and rarely donated. |
| Workwear and uniforms: scrubs, steel-toe boots, chef coats | Job-training programs want them; thrift stores undervalue them. |
| Religious books | Need separate handling: some must be retired respectfully, not resold or recycled. |
| Gift cards | The one money item worth having in v1: a fallback when an org can't take goods. |

These "why now" reasons are working assumptions. The research under way will confirm which organizations actually flag each item as most needed.

**Future possibilities** (all listed in the taxonomy file):

| Phase | What gets added |
|---|---|
| Phase 2 | **Themed kit pages** ("build a homeless outreach kit", new apartment, foster care, hospital, military care package, disaster relief, birthday): each lists the contents and who takes finished kits. **Seasonal calendar** for holiday food (Thanksgiving boxes, turkeys, Passover food), toy drives, prom dresses and back-to-school supplies. |
| Phase 3 | **Vehicles** (cars, boats, RVs; a different flow with title transfer and tax forms), **collectibles**, **theater and costume** items, **office supplies and furniture lots** for business donors, and **cash giving** as links to each org's own donation page. The site never handles money. |
| Phase 4 | **Non-goods giving**: assets (stock, crypto, real estate), points and passes (airline miles, transit passes, tickets), raffle and auction items, **body and health** (blood, platelets, marrow, hair, breast milk, organ donor registration; links to official programs only), and **time, skills and space** (volunteering, pro bono work, lending rooms or storage). Volunteer matching is a different product, so decide at that point whether to build it or link out. |

---

## 3. Data model (Postgres + PostGIS)

```
organizations     id, name, type (nonprofit|government|for_profit), website, phone, email,
                  ein, mission_blurb, logo_url

locations         id, org_id, name, address, city, zip, geom (PostGIS point),
                  location_type (store|bin|warehouse|office|fridge|virtual),
                  is_active, notes

categories        id, slug, name, parent_id,
                  kind (goods|money|body|time_skill_space),   -- only goods in v1
                  status (live|planned)
                  -- tree: clothing > kids > outerwear; books > paperbacks; food > nonperishable

needs             id, location_id (or org_id), category_id, urgency (normal|high),
                  valid_from, valid_to, source_url, noted_at
                  -- "most needed right now" items, e.g. winter coats Dec-Mar

kits              id, slug, name, description, contents (category_id[]),
                  accepting_org_ids[]             -- Phase 2 themed kits

item_aliases      id, category_id, alias          -- "onesie" -> baby clothing; "sofa" -> couch

acceptance_rules  id, location_id (or org_id), category_id,
                  accepts (bool), min_condition (new|like_new|used|worn),
                  notes                           -- "no textbooks >10 yrs", "car seats must be new"

donation_methods  id, location_id, method (drop_off|bin|appointment|free_pickup|paid_pickup|mail),
                  booking_url, service_area (polygon or zip list)

hours             id, location_id, day_of_week, opens, closes, valid_from, valid_to

drives            id, org_id, name, starts_on, ends_on, categories[], description
                  -- seasonal drives like Coats for Kids

verifications     id, location_id, verified_at, method (phone|website|visit|org_claimed),
                  verified_by, source_url

reports           id, location_id, kind (closed|wrong_hours|not_accepting|other),
                  message, created_at, status
```

Key decision: **acceptance rules attach to (location, category)** and carry a condition threshold. That lets us answer "will they take my *worn* kids' coat?" directly.

---

## 4. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js (App Router) + TypeScript + Tailwind** | Server-rendered listing pages give good SEO for searches like "donate couch Somerville", which is where most traffic will come from. |
| Database | **Supabase (Postgres + PostGIS)** | Geo queries (`ST_DWithin`), auth for org accounts later, row-level security, and a free tier. |
| Search | Postgres full-text search + `pg_trgm` on categories and aliases | Enough for v1. Move to Typesense or Algolia only if needed. |
| Maps | **MapLibre GL + OpenStreetMap tiles** (or Mapbox) | Free or cheap. |
| Geocoding | Mapbox or Google Geocoding at import time | Store lat/lng once; don't geocode per request. |
| Hosting | **Vercel** | Zero-config Next.js hosting with preview deploys. |
| Admin | Supabase table editor at first, then a simple `/admin` page | Fast way to enter and verify data. |
| Analytics | Vercel Analytics or Plausible | Track searches that return no results; these show coverage gaps. |

You already have Supabase and Vercel connected here, so setup is quick.

---

## 5. Data pipeline

The data matters more than the code. Listings go stale quickly; most of the guides found during research were 2–5 years old.

1. **Seed** (Phase 0): hand-enter about 60–100 Boston metro locations from:
   - [data/boston-seed.csv](data/boston-seed.csv) (this research)
   - City of Boston Zero Waste Directory
   - GBFB Partner Agency Locator (food pantries)
   - Somerville Food Security Coalition list and Cambridge resource lists
2. **Verify:** call or check the website for every listing before launch. Record a `verifications` row with the source URL.
3. **Keep fresh:**
   - Re-verify each listing every 90 days. Run a nightly job to flag stale listings and show "last verified X months ago" in the UI.
   - Run a weekly check of each org's donation page (Firecrawl or similar) that flags changes for human review. **Never auto-publish scraped changes.**
   - User reports go into an admin queue.
   - Once orgs can claim listings (v2), they keep their own info current.
4. **Seasonal calendar:** add recurring drives (coat drives Oct–Jan, back-to-school in Aug, holiday food drives in Nov–Dec, college move-out in May).

---

## 6. Phases

**Phase 0: Data foundation**
- Finish the research gaps listed above.
- Build the category tree (~40 categories) and alias list (~200 terms).
- Enter and verify the seed data in a spreadsheet, then import it.

**Phase 1: MVP**
- Set up the Next.js app, the Supabase schema with migrations, and a seed import script.
- Build the home search (item + ZIP), the results list and map, and location pages.
- Add condition and method filters, "open now", and seasonal drives.
- Add "report a problem" and "suggest a location".
- Add SEO: static pages for each category × town (e.g., `/donate/books/cambridge`) and schema.org `Place` markup.
- Launch on Vercel with the domain.

**Phase 2: Trust and freshness**
- Build the admin queue for reports and suggestions.
- Run the stale-listing job and the page-change watcher.
- Show "Last verified" badges.
- Track zero-result searches and fill those gaps.
- Add themed kit pages and the seasonal calendar (see the item coverage roadmap).

**Phase 3: Orgs and growth**
- Let orgs claim and edit their listings, and post "current needs".
- Add alerts and saved searches.
- Add vehicles, collectibles, theater items, business-donor lots, and links to each org's cash-giving page.
- Expand to the next metro (Providence or Worcester), reusing the pipeline.

**Phase 4: Beyond goods**
- Add non-goods giving: assets, points and passes, auction items, body and health donations, and time, skills and space.
- Decide whether to build volunteer matching or link out to existing services.

---

## 7. Risks
- **Stale data** is the main risk. The fixes are visible verification dates, re-verification every 90 days, and user reports.
- **Liability and trust:** label for-profit services (e.g., ReSupply) and "bins" clearly. Some textile bins are run by for-profit recyclers, not charities.
- **Scope creep into services:** this is a directory for *giving* things, not for *getting* help. Don't drift into human-services territory; that would compete with 211 and findhelp.
- **Org relationships:** some orgs want fewer drop-offs of low-quality items. Showing the "does NOT accept" rules up front helps them and builds goodwill for later listing claims.

---

## 8. Next steps
1. Fill the research gaps (electronics, toiletries, shoes, library Friends groups).
2. Finalize the category tree and aliases.
3. Scaffold the Next.js + Supabase project and the schema migration.
4. Import the seed CSV and build the search page.
