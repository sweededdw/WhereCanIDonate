# WhereCanIDonate.com — Build Plan

**Goal:** One place where someone types *"I have a bag of kids' clothes / a couch / 40 paperbacks / canned food"* plus their ZIP code and gets a list of nearby places that will actually take it: where to go, when they're open, and what they reject.

**Launch market:** Boston metro (Boston, Cambridge, Somerville, Brookline, Newton, Quincy, Medford, Arlington, Watertown, Waltham, and nearby towns). We'll add other metros later using the same pipeline.

Last updated: 2026-12-22

---

## 1. Research: Boston metro donation landscape

The first pass of this section was a list of about 35 organizations from guides of varying age. It has been replaced by research done on 2026-12-22, in which every organization's own website was read for what it takes, what it refuses, where and when, and how to reach it.

**Where the research lives**

| File | What it holds |
|---|---|
| [data/research/](data/research/) | The raw research files: adult clothing, kids and baby, books, food, furniture and household, technology, specialty items, urgent gaps, long-tail items, and drop boxes and bins; plus the ring 10–30 miles out (`bins-ring` from the bin operators' own locators, and `ring-west`, `ring-northwest`, `ring-northshore`, `ring-south`, `ring-chains`). |
| [data/organizations.json](data/organizations.json) | All 406 organizations merged into one record each, with mission, contact details, accepted and refused items, locations, fees, pickup rules, status, sources and the date checked. |
| [data/org-categories.json](data/org-categories.json) | Which item categories each organization belongs under, decided by reading its list rather than matching keywords. Edit this file to correct a listing. |
| [data/item-routing.json](data/item-routing.json) | For 131 hard-to-place items (old TVs, paint, trophies, car seats), where each one can go, including recycling when nobody takes it as a donation. |
| [web/src/data/locations.json](web/src/data/locations.json), [web/src/data/orgs.json](web/src/data/orgs.json) | What the site shows. Written by the import script; do not edit by hand. |

**What is on the site:** 1,679 places from 195 organizations. 1,522 are pinned at their street address, 108 at their ZIP code, and 49 are regional or mail-in. By distance from downtown: 576 under 10 miles, 555 at 10–20, 492 at 20–30, and 7 just past 30.

**The ring 10–30 miles out (added 2026-12-22).** Most of what is out there now is clothing and textile bins: about 950 of them, taken from the operators' own locators (Planet Aid, Bay State Textiles, Red Cross, Helpsy, Cradles to Crayons, Epilepsy Foundation). Staffed places are thin: 89 in the ring, against 168 inside 10 miles. Town-by-town research put 34 new organizations on the site (food pantries, town swap shops and textile programs, a few thrift shops) and 18 new chain branches (10 Goodwill, 7 Savers, the Salvation Army store in Lynn). Another 43 ring organizations were found but could not be confirmed on their own sites and are left off, among them Daniel's Table and Natick Service Council (Framingham/Natick), Charity Guild (Brockton), Weymouth Food Pantry, Open Pantry of Lowell, Woburn Council of Social Concern, Andover Thrift Shop and Bethany Thrift Shop (Quincy). Towns with no confirmed staffed place yet: Saugus, Peabody (thrift), Revere, Winthrop, Wakefield, Lynnfield, Topsfield, Weston, Wayland, Hudson, Marlborough (besides Savers), Concord (besides Goodwill), Lowell (besides St. Vincent de Paul), Billerica, Wilmington (besides Savers), Braintree, Weymouth, Randolph, Holbrook, Avon, Stoughton, Canton, Sharon, Norwood (besides Savers), Walpole, Hull and Cohasset.

**What was left off the site, and why**

| Group | Count | Reason |
|---|---|---|
| Not confirmed | 43 | The organization's own site could not be read (blocked, down, or Instagram-only), so details come from other sources. Includes the community fridges in Cambridge, Somerville, Brookline and Dorchester, Daily Table, Got Books, Better World Books boxes and the Brookline and Medford textile pages. A person needs to open these. |
| Not taking donations now | 41 | Closed, paused, or unclear on the day checked. Includes Dress for Success Boston (intake reopens Jan 12-14), Room to Grow (registry only), The Greater Boston Food Bank (no walk-in food), Boomerangs under Fenway Health (closed June 2024) and Cambridge Public Library. |
| Off-season drives | 5 | Toys for Tots, Christmas in the City, the Home for Little Wanderers gift drive, Belle of the Ball and the Belmont ski sale. They return when next season's dates are posted. |
| Not a donation | 54 | City recycling and disposal programs, business-only takers (Food For Free, The Furniture Trust), neighbor-to-neighbor exchanges (Buy Nothing, Freecycle), shops that buy items and paid mail-in recycling bags. These belong in a future "nobody takes it? here is what to do" section. |
| No category yet | 17 | Vehicles, hair, coins, stamps and trophies. See Phases 3 and 4 in the roadmap below. |

**Corrections to the first pass.** These are the facts most likely to be repeated wrongly from older guides:

- **Rosie's Place** takes no clothing and no food from the public. It takes new socks, underwear and sports bras only.
- **The Greater Boston Food Bank** does not take walk-in food. Food goes to a partner pantry.
- **Food For Free** moved to 59 Inner Belt Rd, Somerville, and takes food from businesses only. **Lovin' Spoonfuls** is now Spoonfuls, in Newton, also business-only. **Daily Table** has closed.
- **Cradles to Crayons** is at 281 Newtonville Ave, Newton, and takes no toys and no baby gear.
- **Catie's Closet** is at 28 Loon Hill Rd, Dracut, with a bin at 63 Sprague St, Hyde Park.
- **Coats for Kids & Families** runs October 5, 2026 to January 9, 2027.
- **Habitat ReStore** pickup is a paid service through ReSupply. Drop-off is free.
- **St. Vincent de Paul** has no store in the inner metro.
- **Epilepsy Foundation New England** pickup takes no furniture.
- **New Life Furniture Bank** is in Walpole and takes drop-offs on Saturdays only.
- **Boomerangs** as run by Fenway Health closed in June 2024. More Than Words now uses the name, with stores in Boston, Waltham (56 Felton St) and Cambridge (563 Massachusetts Ave, by appointment), and takes clothing and housewares as well as books.
- **Second Chances** removed its Danehy Park bins on October 26, 2026, so it has no public bin in Cambridge.
- **Big Brother Big Sister Foundation**: 184 High St is a mailing address, not a drop-off. It collects by home pickup.
- **City of Boston textile bins** are now run by CMRK, and the city page asks people to avoid soiled, badly stained or ripped items. For torn or stained fabric, the bins run by Bay State Textiles and Helpsy still take anything clean and dry.
- **Bikes Not Bombs** is at 284 Amory St, suggests $20 to $40 with each bike, and is closed December 23 to January 8.
- **Good Sports** (Braintree) takes new gear from manufacturers only. **CommonWheels** has no bike donation program.
- **Prison Book Program** is at 1306 Hancock St, Quincy.
- **Public libraries** mostly restrict or refuse book donations; the Friends groups are the route, each with its own rules.

**Still open**

- **Items with no confirmed taker in the metro:** scrubs, steel-toe boots, chef coats and school uniforms (general clothing takers only), maternity items, theater costumes, acoustic pianos, used car seats, seeds and soil. Used strollers, cribs and other baby gear have one confirmed taker (Community Giving Tree).
- **Jewish religious books** go to the JCAM genizah program ($36 a box, by appointment). No confirmed route yet for other faiths' texts.
- **Nobody asks for rideshare gift cards.** Grocery, pharmacy and general-store cards are the ones organizations list.
- **Community fridges** post their status on Instagram, which could not be read. Only the Watertown and Newton fridges are confirmed.
- **Food pantries:** about a dozen pantries on the GBFB locator were not reached.
- **Bins:** More Than Words container addresses, Goodwill and Salvation Army bins at town drop-offs, and the smaller state-listed collectors (Apparel Impact, Hartsprings and others) are not captured. Helpsy, Planet Aid, Red Cross, Epilepsy Foundation, Cradles to Crayons and Bay State Textiles all publish locator data that could be imported on a schedule; the endpoints are noted in [data/research/bins.json](data/research/bins.json).
- **Hours** are stored as each organization wrote them. They are not yet turned into opening times, so "open now" does not work for these listings.
- **"Needed most right now" lists** come from each site on the day it was read and will go stale first.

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

These "why now" reasons were checked against the research. Two changed: no organization asks for rideshare gift cards, and no workwear-specific taker was found, so scrubs and boots go to general clothing takers.

**Switched off on the site until a place is listed** (as of 2026-12-22)

The category pages only make an item clickable when at least one place on the site takes it. With the research imported, 346 of the 348 items in live groups are clickable. The two that are not are **seeds** and **soil**. Each item switches on by itself once a place that takes it is added. To see the current list, run `scripts/category-coverage.ts` from `web/`.

A search now matches a place only if the place names that item, or takes its whole category. "Couch" finds the 9 organizations that take furniture in general, not every place that takes a desk. Items with only one or two takers (hearing aids, bandages, lawn mowers, most baby gear, religious books) are the thinnest parts of the data.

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

1. **Research** (done 2026-12-22): ten research passes over each organization's own website, saved in [data/research/](data/research/). The first hand-made list, [data/boston-seed.csv](data/boston-seed.csv), is superseded and kept only for reference.
2. **Build the site data.** Run these from the project root whenever research files change:
   - `python3 data/scripts/merge_research.py` merges the research into `data/organizations.json`.
   - `python3 data/scripts/geocode.py` looks up street addresses with the US Census geocoder (cached in `data/geocode-cache.json`).
   - From `web/`: `JITI_ALIAS='{"@":"'$PWD'/src"}' node_modules/.bin/jiti scripts/import-research.ts` writes the two files the site reads. It lists only organizations that were confirmed on their own site and are taking donations, and prints what it left off and why.
   - A new organization also needs an entry in `data/org-categories.json`. The import warns about any that are missing.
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
1. Have a person open the 86 unconfirmed organizations: the 43 inner-metro ones (community fridges, Brookline and Medford textile pages) and the 43 in the ring (see the list above). Many keep their donation lists in images or PDFs that automated reading could not get.
1. Fill the ring towns with no confirmed staffed place (listed in section 1), starting with Brockton, Lowell, Framingham, Quincy and Weymouth, the biggest.
2. Turn written hours into opening times so "open now" works.
3. Add the "nobody takes it" section from the recycling and exchange records already collected.
4. Import the bin operators' own locator feeds on a schedule instead of by hand.
5. Move the data into Supabase and set up the 90-day re-check.
