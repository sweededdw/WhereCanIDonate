import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, ChevronDown } from "lucide-react";
import { DaysLeft } from "@/components/Clock";
import { Disclosure } from "@/components/ui/Disclosure";
import { DriveProgress, MonthStrip } from "@/components/ui/Timeline";
import { LOCATIONS, fmtDate, type Location } from "@/lib/search";
import { categoryName } from "@/lib/categories";
import { curateRefusals } from "@/lib/refusals";
import { searchHref } from "@/data/taxonomy";

export const metadata: Metadata = { title: "Seasonal drives" };

// Recurring drives from the build plan's seasonal calendar. Dates are typical
// windows, not confirmed for 2027; each becomes a `drives` row once confirmed.
const CALENDAR = [
  { months: "Jan–Mar", span: [0, 1, 2], name: "Winter outreach", what: ["Sleeping bags", "Hand warmers", "New socks", "Gloves"] },
  { months: "Feb–Apr", span: [1, 2, 3], name: "Prom dress drives", what: ["Formal dresses", "Suits", "Dress shoes", "Accessories"] },
  { months: "May", span: [4], name: "College move-out", what: ["Furniture", "Kitchenware", "Lamps", "Unopened food"] },
  { months: "Aug", span: [7], name: "Back to school", what: ["Backpacks", "Notebooks", "Calculators", "School shoes"] },
  { months: "Oct–Jan", span: [9, 10, 11, 0], name: "Coat drives", what: ["Coats", "Snow pants", "Boots"] },
  { months: "Nov–Dec", span: [10, 11], name: "Holiday food", what: ["Thanksgiving boxes", "Frozen turkeys", "Canned goods"] },
  { months: "Nov–Dec", span: [10, 11], name: "Toy drives", what: ["New toys", "Books"] },
];

type Drive = { key: string; org: string; partners: string | null; season: { from: string; to: string }; sites: Location[] };

// One row per drive, not per drop-off site: a drive with 16 sites is one drive.
function groupDrives(): Drive[] {
  const map = new Map<string, Drive>();
  for (const l of LOCATIONS) {
    if (!l.season) continue;
    const key = `${l.orgName}|${l.season.from}|${l.season.to}`;
    let d = map.get(key);
    if (!d) {
      // "Coats for Kids & Families (Caring Partners, Inc. / Anton's Cleaners)" → name + partners.
      const m = l.orgName.match(/^(.*?)\s*\((.*)\)\s*$/);
      d = { key, org: m ? m[1] : l.orgName, partners: m ? m[2] : null, season: l.season, sites: [] };
      map.set(key, d);
    }
    d.sites.push(l);
  }
  return [...map.values()].sort((a, b) => a.season.to.localeCompare(b.season.to));
}

export default function DrivesPage() {
  const drives = groupDrives();
  return (
    <div className="mx-auto max-w-3xl px-5 pt-14">
      <h1 className="page-title">Seasonal drives</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-2">
        Some of the best places to give only collect for a few weeks a year. Open a drive to see what it takes and where to drop off.
      </p>

      <section className="mt-14" aria-labelledby="now">
        <h2 id="now" className="text-sm font-medium text-ink-2">
          Running now
        </h2>
        <ul className="mt-4 grid gap-4">
          {drives.map((d) => (
            <li key={d.key}>
              <DriveCard d={d} />
            </li>
          ))}
        </ul>
        {drives.length === 0 && <p className="mt-4 text-ink-2">Nothing is running right now. Check the calendar below.</p>}
      </section>

      <section className="mt-16" aria-labelledby="year">
        <h2 id="year" className="text-sm font-medium text-ink-2">
          Through the year
        </h2>
        <div className="mt-2 border-t border-line">
          {CALENDAR.map((c) => (
            <Disclosure
              key={c.name}
              name="calendar"
              title={c.name}
              sub={<span className="tnum">{c.months}</span>}
              meta={<MonthStrip months={c.span} label={`${c.name} usually run`} />}
            >
              <p className="text-sm text-ink-2">Usually collected in the Boston area. Tap one to find places now.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {c.what.map((w) => (
                  <Link key={w} href={searchHref(w.toLowerCase())} className="btn btn-soft h-9 px-3.5 text-sm">
                    {w}
                  </Link>
                ))}
              </div>
            </Disclosure>
          ))}
        </div>
        <p className="mt-6 text-sm text-ink-2">
          Dates are typical windows; we add specific drives as organizers confirm them. Running one?{" "}
          <Link href="/suggest?kind=drive" className="font-medium text-harbor underline underline-offset-4">
            Add it here
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

function DriveCard({ d }: { d: Drive }) {
  return (
    <article className="rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h3 className="text-xl font-medium tracking-[-0.02em]">{d.org}</h3>
          <p className="tnum mt-1 flex items-center gap-1.5 text-sm text-ink-2">
            <CalendarDays size={15} aria-hidden className="text-harbor" />
            {fmtDate(d.season.from)} – {fmtDate(d.season.to)}
          </p>
        </div>
        <span className="rounded-full bg-accent-soft px-3 py-1 text-sm font-medium text-ink">
          <DaysLeft to={d.season.to} />
        </span>
      </div>
      <div className="mt-4">
        <DriveProgress from={d.season.from} to={d.season.to} />
      </div>
      <div className="mt-6">
        <DriveDetails d={d} />
      </div>
    </article>
  );
}

function DriveDetails({ d }: { d: Drive }) {
  const takes = [...new Set(d.sites.flatMap((s) => s.categories))].map(categoryName);
  const refusals = curateRefusals(d.sites[0]);
  const wont = [...refusals.items, ...(refusals.conditions ? [refusals.conditions.replace(/^Nothing /, "anything ")] : [])];
  return (
    <div className="grid gap-6">
      {d.partners && <p className="text-sm text-ink-2">Run with {d.partners}.</p>}

      <dl className="grid gap-4 text-[15px] sm:grid-cols-2">
        <div>
          <dt className="font-medium text-yes">Takes</dt>
          <dd className="mt-1 text-ink-2">{takes.join(", ")}</dd>
        </div>
        {wont.length > 0 && (
          <div>
            <dt className="font-medium text-no">Won&rsquo;t take</dt>
            <dd className="mt-1 text-ink-2 first-letter:uppercase">{wont.map((w, i) => (i ? w.charAt(0).toLowerCase() + w.slice(1) : w)).join(", ")}</dd>
          </div>
        )}
      </dl>

      <details className="disclose group/sites border-t border-line">
        <summary className="-mx-2 flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-2 py-3 text-[15px] font-medium hover:bg-ink/[0.03] [&::-webkit-details-marker]:hidden">
          <span>
            <span className="tnum">{d.sites.length}</span> drop-off {d.sites.length === 1 ? "site" : "sites"}
          </span>
          <ChevronDown size={16} aria-hidden className="text-ink-2 transition-transform duration-200 group-open/sites:rotate-180" />
        </summary>
        <ul className="grid gap-x-6 pb-1 sm:grid-cols-2">
          {d.sites.map((s) => (
            <li key={s.id}>
              <Link
                href={`/places/${s.id}`}
                className="group/site flex items-center justify-between gap-3 border-b border-line py-2.5 text-[15px] hover:text-harbor"
              >
                <span className="min-w-0 truncate">{s.name.replace(/^Anton's Cleaners - /, "")}</span>
                <ArrowUpRight
                  size={15}
                  aria-hidden
                  className="shrink-0 text-ink-3 transition-transform duration-150 group-hover/site:translate-x-0.5 group-hover/site:-translate-y-0.5 group-hover/site:text-harbor"
                />
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
