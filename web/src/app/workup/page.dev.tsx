import type { Metadata } from "next";
import Link from "next/link";
import { LOCATIONS } from "@/lib/search";
import { CATEGORIES } from "@/lib/categories";
import { Disclosure } from "@/components/ui/Disclosure";

export const metadata: Metadata = { title: "Site plan and launch steps", robots: { index: false } };

const SECTIONS = [
  ["status", "Where things stand"],
  ["sitemap", "Sitemap"],
  ["flow", "Main user flow"],
  ["wireframes", "Wireframes"],
  ["architecture", "How it fits together"],
  ["data", "Data model"],
  ["publish", "How to publish it"],
  ["costs", "Running costs"],
  ["checklist", "Launch checklist"],
] as const;

export default function WorkupPage() {
  const body: Record<(typeof SECTIONS)[number][0], React.ReactNode> = {
    status: <Status />,
    sitemap: <Sitemap />,
    flow: <Flow />,
    wireframes: <Wireframes />,
    architecture: <Architecture />,
    data: <DataModel />,
    publish: <Publish />,
    costs: <Costs />,
    checklist: <Checklist />,
  };
  return (
    <div className="mx-auto max-w-4xl px-5 pt-14">
      <h1 className="page-title">Site plan and launch steps</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-2">
        How WhereCanIDonate.com goes from this local prototype to a live site. Open a section to read it. Companion to{" "}
        <code className="text-base">BUILD_PLAN.md</code>.
      </p>
      {/* The list of sections is the table of contents; each opens in place. */}
      <div className="mt-12 border-t border-line">
        {SECTIONS.map(([id, label]) => (
          <Disclosure key={id} id={id} size="lg" title={label} defaultOpen={id === "status"}>
            <div className="workup-section">{body[id]}</div>
          </Disclosure>
        ))}
      </div>
    </div>
  );
}

/* ---------------- status ---------------- */

function Status() {
  const real = [
    "Item search with aliases (“sofa” finds furniture, “onesie” finds baby clothes)",
    "ZIP lookup and distance sort for 50 metro ZIPs, plus “use my location”",
    "Condition filter; “torn” or “stained” in the search is detected automatically",
    "“Won’t take” rules that remove places and say why",
    "How-to-give and open-now filters, and seasonal drives that hide when they end",
    `${LOCATIONS.length} listings imported from data/boston-seed.csv by a script`,
    "Category × town SEO pages with schema.org Place markup",
  ];
  const mocked = [
    "“Report a problem” and “Suggest a place” forms show success but save nothing",
    "Map pins are hand-placed, not geocoded; 20 listings only have a town",
    "Only St. Francis House has hours, so “Open now” finds just one place",
    "Admin page has no login and shows sample reports",
    "Data is a JSON file, not Supabase",
  ];
  return (
    <>
      <div className="mt-6 grid gap-10 sm:grid-cols-2">
        <div>
          <p className="font-medium text-yes">Working in the prototype</p>
          <ul className="mt-3 space-y-2 text-ink-2">
            {real.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
        <div>
          <p className="font-medium text-warn">Stubbed for now</p>
          <ul className="mt-3 space-y-2 text-ink-2">
            {mocked.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
      </div>
    </>
  );
}

/* ---------------- sitemap ---------------- */

const MAP: { title: string; path: string; href: string; note: string; children?: { title: string; path: string; href: string; note: string }[] }[] = [
  {
    title: "Search results", path: "/search", href: "/search?q=kids+clothes&zip=02139", note: "List + map, filters",
    children: [{ title: "Listing", path: "/places/[id]", href: "/places/st-francis-house", note: "Takes, won't take, hours, report" }],
  },
  { title: "SEO pages", path: "/donate/[item]/[town]", href: "/donate/books/cambridge", note: "One per item × town, built ahead of time" },
  { title: "Drives", path: "/drives", href: "/drives", note: "Running now + yearly calendar" },
  { title: "Suggest a place", path: "/suggest", href: "/suggest", note: "Feeds the review queue" },
  { title: "Admin", path: "/admin", href: "/admin", note: "Verification + reports (login later)" },
];

function Box({ title, path, href, note, strong }: { title: string; path: string; href: string; note: string; strong?: boolean }) {
  return (
    <Link
      href={href}
      className={`block rounded-xl px-4 py-3 transition-shadow hover:shadow-lift ${strong ? "bg-ink text-paper" : "bg-surface ring-1 ring-line-strong"}`}
    >
      <span className="font-display font-semibold">{title}</span>
      <span className={`mt-0.5 block font-mono text-xs ${strong ? "text-paper/70" : "text-ink-3"}`}>{path}</span>
      <span className={`mt-1.5 block text-xs ${strong ? "text-paper/80" : "text-ink-2"}`}>{note}</span>
    </Link>
  );
}

function Sitemap() {
  return (
    <>
      <p className="mt-3 max-w-2xl text-ink-2">Every box opens that page in this prototype. Most visitors arrive from Google on an SEO page or a listing, not the home page.</p>
      <div className="mt-8 overflow-x-auto rounded-2xl bg-[linear-gradient(var(--color-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-line)_1px,transparent_1px)] bg-[size:24px_24px] p-6 ring-1 ring-line sm:p-8">
        <div className="min-w-[760px]">
          <div className="mx-auto w-64">
            <Box title="Home" path="/" href="/" note="“I have ___ near ___” search" strong />
          </div>
          {/* connector */}
          <div className="mx-auto h-6 w-px bg-ink-3" />
          <div className="mx-[10%] h-px bg-ink-3" />
          <div className="grid grid-cols-5 gap-4">
            {MAP.map((m) => (
              <div key={m.path} className="flex flex-col items-stretch">
                <div className="mx-auto h-5 w-px bg-ink-3" />
                <Box {...m} />
                {m.children?.map((c) => (
                  <div key={c.path}>
                    <div className="mx-auto h-5 w-px bg-ink-3" />
                    <Box {...c} />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-2">
            <span>Header on every page: Find a place · Drives · Suggest a place</span>
            <span>Footer: SEO links, report problems, about</span>
            <span>Later: /kits/[slug], /orgs/claim, /alerts</span>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------------- flow ---------------- */

function Flow() {
  const steps = [
    ["Types what they have", "“bag of kids’ clothes” + 02139. Chips help people who don’t know what to type."],
    ["Sees who takes it", "Sorted by distance. Places that refuse it are removed and listed with the reason."],
    ["Narrows it down", "Condition, drop-off vs. pickup, open now."],
    ["Opens a listing", "Takes / won’t take, hours, condition, last verified."],
    ["Goes, or reports", "Directions or call. If something’s wrong, one tap reports it."],
  ];
  return (
    <>
      <ol className="mt-8 grid gap-6 sm:grid-cols-5">
        {steps.map(([t, d], i) => (
          <li key={t} className="relative">
            <span className="tnum grid h-8 w-8 place-items-center rounded-full bg-ink text-sm font-semibold text-paper">{i + 1}</span>
            {i < steps.length - 1 && <span className="absolute top-4 left-10 hidden h-px w-[calc(100%-2.5rem)] bg-line-strong sm:block" />}
            <p className="mt-3 font-medium">{t}</p>
            <p className="mt-1 text-sm text-ink-2">{d}</p>
          </li>
        ))}
      </ol>
      <p className="mt-8 max-w-2xl text-sm text-ink-2">
        Dead end handling: no match shows who explicitly refuses the item, a “Suggest a place” button, and an Earth911
        recycling link. Every zero-result search gets logged so we know which gaps to fill first.
      </p>
    </>
  );
}

/* ---------------- wireframes ---------------- */

function Bar({ w = "100%", h = 8, dark }: { w?: string; h?: number; dark?: boolean }) {
  return <div className={`rounded-sm ${dark ? "bg-ink/70" : "bg-ink/15"}`} style={{ width: w, height: h }} />;
}

function Frame({ title, href, children, mobile }: { title: string; href: string; children: React.ReactNode; mobile?: boolean }) {
  return (
    <figure>
      <div className={`overflow-hidden rounded-xl bg-surface ring-1 ring-line-strong ${mobile ? "mx-auto w-[220px]" : ""}`}>
        <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-ink/15" />
          <span className="h-2 w-2 rounded-full bg-ink/15" />
          <span className="h-2 w-2 rounded-full bg-ink/15" />
          <span className="ml-2 h-3 flex-1 rounded bg-ink/5" />
        </div>
        <div className="p-4">{children}</div>
      </div>
      <figcaption className="mt-3 flex items-baseline justify-between text-sm">
        <span className="font-medium">{title}</span>
        <Link href={href} className="text-harbor underline decoration-line-strong">Open live</Link>
      </figcaption>
    </figure>
  );
}

function Wireframes() {
  return (
    <>
      <p className="mt-3 max-w-2xl text-ink-2">Low-detail layouts for the four key screens. Orange marks the one action each screen is built around.</p>
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <Frame title="Home" href="/">
          <Bar w="55%" h={14} dark />
          <div className="mt-2"><Bar w="70%" /></div>
          <div className="mt-4 flex gap-2 rounded-lg p-2 ring-1 ring-ink/20">
            <div className="flex-1 space-y-1 py-1"><Bar w="80%" h={10} /></div>
            <div className="w-16 py-1"><Bar h={10} /></div>
            <div className="w-16 rounded bg-accent" />
          </div>
          <div className="mt-2 flex gap-1">{[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-3 w-10 rounded-full ring-1 ring-ink/20" />)}</div>
          <div className="mt-5 grid grid-cols-[1.4fr_1fr] gap-3">
            <div className="space-y-2">{[1, 2, 3, 4].map((i) => <Bar key={i} w={`${90 - i * 8}%`} />)}</div>
            <div className="space-y-1.5 rounded-lg bg-accent-soft p-2"><Bar w="60%" /><Bar w="90%" /><div className="h-3 w-12 rounded bg-accent" /></div>
          </div>
          <div className="mt-5 grid grid-cols-4 gap-2">{Array.from({ length: 8 }).map((_, i) => <Bar key={i} w="70%" />)}</div>
        </Frame>

        <Frame title="Search results" href="/search?q=couch&zip=02139">
          <div className="flex gap-2 rounded-lg p-1.5 ring-1 ring-ink/20"><div className="flex-1"><Bar h={8} /></div><div className="w-10 rounded bg-accent" /></div>
          <div className="mt-3"><Bar w="60%" h={12} dark /></div>
          <div className="mt-2 flex gap-1">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-2.5 w-8 rounded-full ring-1 ring-ink/20" />)}</div>
          <div className="mt-3 grid grid-cols-[1fr_0.8fr] gap-3">
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-1.5 rounded-md p-2 ring-1 ring-ink/15">
                  <div className="flex justify-between"><Bar w="50%" dark /><Bar w="12%" /></div>
                  <div className="grid grid-cols-2 gap-2"><Bar w="90%" /><Bar w="80%" /></div>
                </div>
              ))}
            </div>
            <div className="relative rounded-md bg-harbor-soft">
              {[[20, 30], [55, 45], [35, 70], [70, 20]].map(([x, y], i) => (
                <span key={i} className={`absolute h-2.5 w-2.5 rounded-full ${i === 1 ? "bg-accent" : "bg-ink/70"}`} style={{ left: `${x}%`, top: `${y}%` }} />
              ))}
            </div>
          </div>
        </Frame>

        <Frame title="Listing" href="/places/st-francis-house">
          <div className="grid grid-cols-[1fr_0.7fr] gap-3">
            <div>
              <Bar w="70%" h={14} dark />
              <div className="mt-2"><Bar w="55%" /></div>
              <div className="mt-3 flex gap-1.5"><div className="h-4 w-16 rounded bg-accent" /><div className="h-4 w-12 rounded ring-1 ring-ink/20" /></div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Bar w="40%" /><Bar w="80%" /><Bar w="70%" /></div>
                <div className="space-y-1.5"><Bar w="50%" /><Bar w="85%" /><Bar w="60%" /></div>
              </div>
              <div className="mt-4 space-y-1.5"><Bar w="30%" dark /><Bar w="70%" /><Bar w="65%" /></div>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-md bg-harbor-soft" />
              <div className="space-y-1.5 rounded-md p-2 ring-1 ring-ink/15"><Bar w="60%" /><Bar w="90%" /><div className="h-3 w-14 rounded ring-1 ring-ink/20" /></div>
            </div>
          </div>
        </Frame>

        <Frame title="Results on a phone" href="/search?q=winter+coat" mobile>
          <div className="flex gap-1 rounded-md p-1 ring-1 ring-ink/20"><div className="flex-1"><Bar h={6} /></div><div className="w-6 rounded bg-accent" /></div>
          <div className="mt-2 h-16 rounded-md bg-harbor-soft" />
          <div className="mt-2"><Bar w="70%" h={9} dark /></div>
          <div className="mt-2 space-y-1.5">
            {[1, 2].map((i) => (
              <div key={i} className="space-y-1 rounded-md p-1.5 ring-1 ring-ink/15"><Bar w="60%" dark /><Bar w="90%" /><Bar w="70%" /></div>
            ))}
          </div>
        </Frame>
      </div>
    </>
  );
}

/* ---------------- architecture ---------------- */

function Node({ title, sub, tone = "plain" }: { title: string; sub: string; tone?: "plain" | "dark" | "soft" }) {
  const cls = tone === "dark" ? "bg-ink text-paper" : tone === "soft" ? "bg-harbor-soft" : "bg-surface ring-1 ring-line-strong";
  return (
    <div className={`rounded-xl px-4 py-3 ${cls}`}>
      <p className="font-display font-semibold">{title}</p>
      <p className={`mt-0.5 text-xs ${tone === "dark" ? "text-paper/75" : "text-ink-2"}`}>{sub}</p>
    </div>
  );
}

function Arrow({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-1 text-xs text-ink-3">
      <span className="h-4 w-px bg-ink-3" />
      {label && <span className="py-0.5">{label}</span>}
      <span className="h-0 w-0 border-x-4 border-t-[6px] border-x-transparent border-t-ink-3" />
    </div>
  );
}

function Architecture() {
  return (
    <>
      <p className="mt-3 max-w-2xl text-ink-2">
        The prototype already runs on the left column. Going live means replacing the JSON file with Supabase and
        deploying to Vercel.
      </p>
      <div className="mt-8 grid gap-6 rounded-2xl bg-[linear-gradient(var(--color-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-line)_1px,transparent_1px)] bg-[size:24px_24px] p-6 ring-1 ring-line sm:p-8 md:grid-cols-3">
        <div>
          <Node title="Visitor's browser" sub="Phone or laptop, arriving from Google or direct" />
          <Arrow label="HTTPS" />
          <Node title="Vercel" sub="Hosts the Next.js app · pages prerendered for SEO · preview deploy for every change" tone="dark" />
          <Arrow label="SQL over HTTPS" />
          <Node title="Supabase" sub="Postgres + PostGIS · ST_DWithin distance search · auth for admin and org accounts" tone="dark" />
        </div>
        <div className="space-y-4">
          <p className="text-sm font-medium text-ink-2">Called from the browser</p>
          <Node title="Map tiles" sub="OpenFreeMap now (free, no key); Mapbox if we need more" tone="soft" />
          <Node title="Fonts" sub="Switzer + Familjen Grotesk; self-host before launch" tone="soft" />
          <Node title="Analytics" sub="Vercel Analytics or Plausible; log zero-result searches" tone="soft" />
        </div>
        <div className="space-y-4">
          <p className="text-sm font-medium text-ink-2">Behind the scenes</p>
          <Node title="Seed import" sub="scripts/import-seed.mjs: CSV to database, geocoded once" />
          <Node title="Nightly stale check" sub="Vercel Cron flags listings not verified in 90 days" />
          <Node title="Weekly page watcher" sub="Firecrawl diffs each org's donation page; a human approves changes" />
          <Node title="Admin queue" sub="Reports + suggestions to review" />
        </div>
      </div>
    </>
  );
}

/* ---------------- data model ---------------- */

const TABLES: [string, string, string][] = [
  ["organizations", "Who runs it", "name, type (nonprofit / government / for-profit), website, phone, EIN"],
  ["locations", "Where to go", "org, address, geom (PostGIS point), type (store / bin / fridge…), active"],
  ["categories", "What it is", `tree of ${CATEGORIES.length} categories now; parent_id, kind, status`],
  ["item_aliases", "What people type", "“sofa” → furniture, “onesie” → baby clothing"],
  ["acceptance_rules", "Yes / no per item", "location × category, accepts, min condition, notes"],
  ["donation_methods", "How to give", "drop-off, bin, appointment, pickup, mail; booking URL, service area"],
  ["hours", "When", "day, opens, closes, valid_from / valid_to"],
  ["drives", "Seasonal", "starts_on, ends_on, categories"],
  ["verifications", "Trust", "verified_at, method (phone / website / visit), source URL"],
  ["reports", "Corrections", "kind, message, status: from the Report button"],
];

function DataModel() {
  return (
    <>
      <p className="mt-3 max-w-2xl text-ink-2">
        From BUILD_PLAN.md section 3. The key choice: acceptance rules attach to a location <em>and</em> a category, with a
        condition threshold, so the site can answer &ldquo;will they take my worn kids&rsquo; coat?&rdquo;
      </p>
      <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {TABLES.map(([t, what, cols]) => (
          <div key={t} className="border-t border-line pt-3">
            <dt className="flex items-baseline justify-between gap-4">
              <code className="font-mono text-sm font-semibold">{t}</code>
              <span className="text-sm text-ink-3">{what}</span>
            </dt>
            <dd className="mt-1 text-sm text-ink-2">{cols}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/* ---------------- publish ---------------- */

function Cmd({ children }: { children: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-xl bg-ink px-4 py-3 font-mono text-[13px] leading-relaxed text-paper/90">
      <code>{children}</code>
    </pre>
  );
}

function Publish() {
  const steps: { title: string; body: React.ReactNode; cmd?: string }[] = [
    {
      title: "Run it locally (done)",
      body: "This is what you're looking at. Edit data/boston-seed.csv, re-run the import, and the site updates.",
      cmd: "cd web\nnpm run seed      # CSV → src/data/locations.json\nnpm run dev       # http://localhost:3000",
    },
    {
      title: "Put the code on GitHub",
      body: "Make one repository for the whole WhereCanIDonate.com folder (plan, data, web). Vercel deploys from it.",
      cmd: "cd ~/Desktop/WhereCanIDonate.com\ngit init && git add . && git commit -m \"Prototype\"\ngh repo create wherecanidonate --private --source . --push",
    },
    {
      title: "Create the Supabase database",
      body: "New project in the US East region (closest to Boston). Turn on PostGIS, run the schema migration, then point the import script at Supabase instead of JSON.",
      cmd: "create extension if not exists postgis;\n-- then: supabase/migrations/001_schema.sql (tables above)\n-- then: npm run seed -- --target=supabase",
    },
    {
      title: "Swap the data source",
      body: (
        <>
          Replace the JSON import in <code>src/lib/search.ts</code> with a Supabase query: one SQL function that takes item,
          lat/lng and filters and returns ranked places. Search moves from the browser to the server, which scales past a few
          hundred listings.
        </>
      ),
    },
    {
      title: "Deploy to Vercel",
      body: "Import the GitHub repo, set the root directory to web/, and add the two Supabase environment variables. Every push to main goes live; every branch gets its own preview link.",
      cmd: "NEXT_PUBLIC_SUPABASE_URL=…\nNEXT_PUBLIC_SUPABASE_ANON_KEY=…",
    },
    {
      title: "Connect the domain",
      body: "Someone else owns wherecanidonate.com, so pick another name. Buy it through Vercel or any registrar. Add it to the Vercel project and point DNS at Vercel. HTTPS is automatic.",
    },
    {
      title: "Verify, then launch",
      body: "Don't announce it until the launch checklist below is done, especially verifying every listing. A wrong address costs a donor a wasted trip.",
    },
  ];
  return (
    <>
      <ol className="mt-8 space-y-10">
        {steps.map((s, i) => (
          <li key={s.title} className="grid gap-4 sm:grid-cols-[40px_1fr]">
            <span className={`tnum grid h-8 w-8 place-items-center rounded-full text-sm font-semibold ${i === 0 ? "bg-yes text-paper" : "bg-ink text-paper"}`}>
              {i === 0 ? "✓" : i + 1}
            </span>
            <div className="min-w-0">
              <p className="font-display text-lg font-semibold">{s.title}</p>
              <p className="mt-1 max-w-2xl text-ink-2">{s.body}</p>
              {s.cmd && <Cmd>{s.cmd}</Cmd>}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

/* ---------------- costs ---------------- */

function Costs() {
  const rows = [
    ["Vercel hosting", "Free (Hobby)", "Hobby is for non-commercial use. Pro is about $20/month if you add ads or revenue."],
    ["Supabase database", "Free", "The free tier pauses after a week with no traffic. Pro is about $25/month once it's live."],
    ["Domain", "About $10–15/year", "For a .com."],
    ["Map tiles", "Free", "OpenFreeMap. Mapbox's free tier is the fallback."],
    ["Geocoding", "Free", "Done once at import time, so it stays well inside free tiers."],
    ["Page watcher", "Usage-based", "Firecrawl, weekly, on about 100 pages."],
  ];
  return (
    <>
      <p className="mt-3 max-w-2xl text-ink-2">Approximate; check current pricing before you sign up. Launching should cost about the price of the domain.</p>
      <table className="mt-6 w-full text-left text-sm">
        <tbody>
          {rows.map(([a, b, c]) => (
            <tr key={a} className="border-b border-line align-top">
              <td className="py-3 pr-4 font-medium">{a}</td>
              <td className="tnum py-3 pr-4 whitespace-nowrap">{b}</td>
              <td className="hidden py-3 text-ink-2 sm:table-cell">{c}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/* ---------------- checklist ---------------- */

function Checklist() {
  const groups: [string, string[]][] = [
    ["Data", [
      "Call or check the website for every listing; record a verification with its source",
      "Fill the 20 missing addresses and geocode all of them",
      "Get hours for every drop-off location",
      "Re-check the 2021 community fridge locations",
      "Fill the research gaps: electronics, toiletries, shoes, Friends of the Library",
    ]],
    ["Product", [
      "Save reports and suggestions to Supabase; email yourself on each one",
      "Log zero-result searches",
      "Admin login (Supabase auth, just you at first)",
      "A visible “last verified” date on every listing",
    ]],
    ["Launch polish", [
      "Self-host the fonts",
      "sitemap.xml and robots.txt (Next.js generates both)",
      "Social share images for listings and SEO pages",
      "About page: who runs this, how listings are checked, how to get a listing fixed",
      "Privacy note: location is used only for distance and never stored",
    ]],
  ];
  return (
    <>
      <div className="mt-8 grid gap-10 sm:grid-cols-3">
        {groups.map(([g, items]) => (
          <div key={g}>
            <p className="font-display text-lg font-semibold">{g}</p>
            <ul className="mt-3 space-y-2.5 text-sm text-ink-2">
              {items.map((it) => (
                <li key={it} className="flex gap-2.5">
                  <span className="mt-0.5 h-4 w-4 shrink-0 rounded ring-1 ring-line-strong" />
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
