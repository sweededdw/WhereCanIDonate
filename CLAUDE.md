# CanIDonateThis (canidonatethis.com)

The folder, GitHub repo and Vercel project still use the old name, WhereCanIDonate. Never show that name to visitors: someone else owns wherecanidonate.com.

- Read `web/AGENTS.md` before writing Next.js code.
- Never hand-edit `web/src/data/locations.json` or `orgs.json`. Change `data/organizations.json`, `data/org-categories.json` or `web/scripts/import-research.ts`, then from `web/` run: `JITI_ALIAS='{"@":"'$PWD'/src"}' node_modules/.bin/jiti scripts/import-research.ts`
- A wrong result costs a donor a wasted trip. When unsure, show a caution instead of guessing.
- Before finishing: `npm test`, `npm run build`. Commit, don't push.
