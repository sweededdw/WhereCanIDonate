import type { Metadata } from "next";
import Link from "next/link";
import { LOCATIONS, ORG_TYPE_LABEL, type Location } from "@/lib/search";
import { Disclosure } from "@/components/ui/Disclosure";

export const metadata: Metadata = { title: "Admin (prototype)", robots: { index: false } };

function gaps(l: Location) {
  const g: string[] = [];
  if (!l.address && l.precision !== "region") g.push("address");
  if (!l.hours.length && !l.season && !l.methods.includes("fridge") && !l.methods.includes("bin")) g.push("hours");
  if (!l.phone && !l.email) g.push("contact");
  if (l.notes?.includes("2021")) g.push("2021 data");
  return g;
}

// Sample rows so the queue's layout is visible. Not real reports.
const SAMPLE_REPORTS = [
  { place: "Union Square fridge", kind: "Closed or moved", msg: "Fridge wasn't there when I went.", when: "Sample" },
  { place: "City of Boston textile bins", kind: "Closed or moved", msg: "The bin at my library is gone.", when: "Sample" },
  { place: "St. Francis House", kind: "Wrong hours", msg: "They said Tuesday drop-offs too.", when: "Sample" },
];

export default function AdminPage() {
  const rows = LOCATIONS.map((l) => ({ l, g: gaps(l) })).sort((a, b) => b.g.length - a.g.length);
  const verified = LOCATIONS.filter((l) => l.verified).length;
  const noAddress = rows.filter((r) => r.g.includes("address")).length;
  const noHours = rows.filter((r) => r.g.includes("hours")).length;
  const stale = rows.filter((r) => r.g.includes("2021 data")).length;

  return (
    <div className="mx-auto max-w-4xl px-5 pt-14">
      <h1 className="page-title">Verification queue</h1>
      <p className="mt-3 max-w-2xl text-ink-2">
        What has to be checked before launch. Prototype: no login, nothing saves. In production this sits behind Supabase auth.
      </p>

      <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Verified" value={verified} of={LOCATIONS.length} good />
        <Stat label="Missing address" value={noAddress} of={LOCATIONS.length} />
        <Stat label="Missing hours" value={noHours} of={LOCATIONS.length} />
        <Stat label="From 2021 sources" value={stale} of={LOCATIONS.length} />
      </dl>

      <div className="mt-12 border-t border-line">
        <Disclosure
          name="admin"
          title="Reports from visitors"
          sub="Sample rows: the report form doesn't save yet"
          meta={<span className="tnum">{SAMPLE_REPORTS.length}</span>}
          defaultOpen
        >
          <ul className="divide-y divide-line">
            {SAMPLE_REPORTS.map((r) => (
              <li key={r.place + r.msg} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="font-medium sm:w-56">{r.place}</span>
                <span className="text-sm text-ink-2 sm:w-36">{r.kind}</span>
                <span className="flex-1 text-sm text-ink-2">&ldquo;{r.msg}&rdquo;</span>
              </li>
            ))}
          </ul>
        </Disclosure>

        {QUEUES.map((q) => {
          const list = rows.filter(q.test);
          // An empty queue is done; don't list it.
          if (!list.length && q.key !== "complete") return null;
          return (
            <Disclosure key={q.key} name="admin" title={q.title} sub={q.sub} meta={<span className="tnum">{list.length}</span>}>
              {list.length ? <ListingTable rows={list} /> : <p className="text-sm text-ink-2">Nothing here.</p>}
            </Disclosure>
          );
        })}
      </div>
    </div>
  );
}

type Row = { l: Location; g: string[] };

// Work queues, in the order someone verifying listings would tackle them.
const QUEUES: { key: string; title: string; sub: string; test: (r: Row) => boolean }[] = [
  { key: "address", title: "Missing an address", sub: "Pins sit on the town center until fixed", test: (r) => r.g.includes("address") },
  { key: "hours", title: "Missing hours", sub: "Open-now can't include these", test: (r) => r.g.includes("hours") },
  { key: "contact", title: "No phone or email", sub: "Donors can't call ahead", test: (r) => r.g.includes("contact") },
  { key: "stale", title: "From 2021 sources", sub: "Recheck before launch", test: (r) => r.g.includes("2021 data") },
  { key: "unverified", title: "Not verified", sub: "Never checked with the organization", test: (r) => !r.l.verified },
  { key: "complete", title: "Complete", sub: "Nothing missing", test: (r) => r.g.length === 0 },
];

function ListingTable({ rows }: { rows: Row[] }) {
  return (
    <div className="max-h-[28rem] overflow-auto rounded-2xl bg-surface ring-1 ring-line">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="sticky top-0 bg-surface text-ink-3">
          <tr className="border-b border-line">
            <th className="px-4 py-3 font-medium">Place</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Missing</th>
            <th className="px-4 py-3 text-right font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ l, g }) => (
            <tr key={l.id} className="border-b border-line last:border-0">
              <td className="px-4 py-2.5">
                <Link href={`/places/${l.id}`} className="font-medium hover:text-harbor">{l.orgName}</Link>
                {l.name !== l.orgName && <span className="block text-ink-3">{l.name}</span>}
              </td>
              <td className="px-4 py-2.5 text-ink-2">{ORG_TYPE_LABEL[l.orgType] ?? l.orgType}</td>
              <td className="px-4 py-2.5">{g.length ? g.join(", ") : <span className="text-ink-3">Nothing</span>}</td>
              <td className="px-4 py-2.5 text-right">
                {l.verified ? <span className="text-yes">Verified</span> : <span className="text-warn">Not verified</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// One number with a bar for its share of all listings. "good" bars fill in
// primary (more is better); gap bars fill in ink at low strength.
function Stat({ label, value, of, good = false }: { label: string; value: number; of: number; good?: boolean }) {
  const pct = of ? Math.round((value / of) * 100) : 0;
  return (
    <div className="rounded-2xl bg-surface p-4 ring-1 ring-line">
      <dt className="text-sm text-ink-2">{label}</dt>
      <dd className="mt-1">
        <span className="tnum font-display text-3xl font-semibold">{value.toLocaleString("en-US")}</span>
        <span className="tnum ml-1.5 text-sm text-ink-3">{pct}%</span>
        <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-ink/[0.07]" aria-hidden>
          <span className={`block h-full rounded-full ${good ? "bg-primary" : "bg-ink/35"}`} style={{ width: `${pct}%` }} />
        </span>
      </dd>
    </div>
  );
}
