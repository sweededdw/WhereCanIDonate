# WhereCanIDonate.com — Vercel launch plan

Saved 2026-12-22. Paused; pick up from step 1.

## Where things stand
- Local git repo at the project root on `main`. Not on GitHub yet.
- Vercel team "sweededdw's projects" (Hobby plan) is already connected to GitHub user **sweededdw**.
- `npm run build` in `web/` passes, but there is no home page yet (only the 404 route).
- No domain yet. `wherecanidonate.com` is already registered by someone else, so a different name is needed.

## Steps
1. **Put the repo on GitHub.** Either install the CLI (`brew install gh && gh auth login`) so Claude can create the repo and push, or create an empty repo at github.com/new (no README) and push to it. Decide whether it is private or public.
2. **Create the Vercel project** from the repo with the root directory set to `web`. Every push then deploys automatically.
3. **Build the home page before going public:** a search box (item + ZIP), a results list with the map, and a page for each location, built from `web/src/data/locations.json`. Replace the "Create Next App" title and description in `web/src/app/layout.tsx`.
4. **Domain:** you don't have one yet, and wherecanidonate.com is taken. Launch on the free `*.vercel.app` address first, then pick a name. Vercel can check whether a name is free, buy it, and set up its DNS.
5. **Turn on Vercel Web Analytics** (free) to see searches that return no results.
6. **Check before going live:** a "last verified" date on every listing, a "report a problem" link, social-preview images, `robots.txt` and a sitemap. No environment variables are needed until Supabase is added.
7. **Plan tier:** Vercel's free Hobby plan is for non-commercial use. Move to the paid Pro plan if you add ads or sponsorships.
