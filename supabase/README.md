# Supabase SQL

Paste each file into the Supabase SQL editor (SQL Editor > New query > Run), in order. Each one is safe to run twice.

| File | What it does | When |
|---|---|---|
| `migrations/20261223000001_reports_and_suggestions.sql` | `reports` and `suggestions` tables. Anyone can send one; nobody can read them with the public key. | Now |
| `migrations/20261223000002_admin_access.sql` | `admins` table and `is_admin()`, so admins can read and handle reports and suggestions. Ends with three steps to do by hand: create your user, turn off sign-ups, add yourself as an admin. | Now |
| `migrations/20261223000003_listings_schema.sql` | Empty tables for the listings (organizations, locations with PostGIS points, categories, acceptance rules, hours, needs, drives, verifications) and `places_near()` for distance search. Everyone can read; admins write. | When moving the listings out of the repo's JSON |
| `migrations/20261230000004_keepalive.sql` | A one-row table the daily cron (`web/src/app/api/cron/keepalive`) reads so Supabase doesn't pause the project. | Before the cron first runs |

The file names follow the Supabase CLI's migration format, so `supabase db push` can apply them later too.

Nothing in the app writes to these tables yet: the report and suggest forms still need to be connected to them.
