import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { ITEM_BY_ID, itemIcon, parseItemIds } from "@/data/items";
import { PLACES } from "@/data/places";
import { findPlaces, type FindOutcome } from "@/lib/find";
import { ResultsView } from "@/components/give/ResultsView";

export const metadata: Metadata = {
  title: "Places that take what you're giving",
  description: "Nearby places that take every item you picked, nearest first, with hours, drop-off rules and directions.",
};

export default function FindPage({ searchParams }: PageProps<"/find">) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <Suspense fallback={<Skeleton />}>
        <FindContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function FindContent({ searchParams }: { searchParams: PageProps<"/find">["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const itemIds = parseItemIds(sp.items);
  const zip = one(sp.zip);
  const saved = one(sp.saved).split(",").filter(Boolean);
  // After the request data is read, so this runs per request (seasonal drives).
  const now = new Date();
  const outcome = findPlaces({ itemIds, zip, now }, PLACES);
  return (
    <>
      <Header outcome={outcome} />
      <Body outcome={outcome} saved={saved} />
    </>
  );
}

const editHref = (ids: string[], zip: string) => {
  const q = new URLSearchParams();
  if (ids.length) q.set("items", ids.join(","));
  if (zip) q.set("zip", zip);
  return `/?${q.toString().replace(/%2C/g, ",")}#pick`;
};

function Header({ outcome }: { outcome: FindOutcome }) {
  const ids = outcome.status === "no-items" ? [] : outcome.itemIds;
  const items = ids.map((id) => ITEM_BY_ID.get(id)!);
  return (
    <header className="mb-8">
      <Link href={editHref(ids, outcome.zip)} className="link-quiet inline-flex items-center gap-1.5 text-sm text-ink-2">
        <ArrowLeft size={15} aria-hidden /> Change items
      </Link>
      <h1 className="page-title mt-4 text-[clamp(2.25rem,1.6rem+2.6vw,3.75rem)]">
        {outcome.status === "ok" ? (
          <>
            Places near {outcome.town.replace(/\s*\(.*\)$/, "")}{" "}
            <span className="tnum text-ink-2">{outcome.zip}</span>
          </>
        ) : (
          "Find places that take it"
        )}
      </h1>
      {items.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-2">{items.length > 1 ? "Taking all of:" : "Taking:"}</span>
          <ul role="list" className="flex flex-wrap gap-2">
            {items.map((item) => (
              <li key={item.id} className="tray-chip pr-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- small decorative icon */}
                <img src={itemIcon(item)} alt="" width={22} height={22} className="size-[22px]" />
                {item.name}
              </li>
            ))}
          </ul>
          <Link href={editHref(ids, outcome.zip)} className="btn btn-soft h-9 px-3 text-sm">
            <Pencil aria-hidden /> Edit
          </Link>
        </div>
      )}
      {outcome.status !== "no-items" && <ZipForm ids={ids} zip={outcome.zip} />}
    </header>
  );
}

function ZipForm({ ids, zip }: { ids: string[]; zip: string }) {
  return (
    <form action="/find" method="get" className="mt-5 flex max-w-md gap-2">
      <input type="hidden" name="items" value={ids.join(",")} />
      <label htmlFor="find-zip" className="sr-only">
        ZIP code or town
      </label>
      <input id="find-zip" name="zip" defaultValue={zip} className="field h-11" autoComplete="postal-code" placeholder="ZIP code, like 02467" />
      <button type="submit" className="btn btn-quiet h-11 shrink-0 px-4">
        Update
      </button>
    </form>
  );
}

function Body({ outcome, saved }: { outcome: FindOutcome; saved: string[] }) {
  if (outcome.status === "no-items") {
    return (
      <Notice title="Pick something to give first">
        Choose one or more items on the <Link href="/#pick" className="underline underline-offset-4">front page</Link>, then add your ZIP.
      </Notice>
    );
  }
  if (outcome.status === "invalid-zip") {
    return (
      <Notice title={outcome.zip ? `“${outcome.zip}” isn’t a ZIP code we recognize` : "Add your ZIP code"} role="alert">
        Enter a 5-digit ZIP code, like 02467, or a town name, like Newton, in the box above.
      </Notice>
    );
  }
  if (outcome.status === "outside-area") {
    return (
      <Notice title={`${outcome.zip} is outside the area we cover`} role="alert">
        So far we list places in Greater Boston, about 30 miles around the city. Try a ZIP code there.
      </Notice>
    );
  }
  if (!outcome.results.length && !outcome.regional.length) {
    const many = outcome.itemIds.length > 1;
    return (
      <Notice title="No place we know takes all of that">
        {many ? (
          <>
            We couldn&rsquo;t find one place that takes every item you picked. Try fewer items at a time:{" "}
            {outcome.itemIds.map((id, i) => (
              <span key={id}>
                {i > 0 && ", "}
                <Link href={`/find?items=${id}&zip=${outcome.zip}`} className="underline underline-offset-4">
                  {ITEM_BY_ID.get(id)!.name.toLowerCase()} only
                </Link>
              </span>
            ))}
            .
          </>
        ) : (
          <>
            Nothing near you is listed for this yet. See{" "}
            <Link href="/nobody-takes-it" className="underline underline-offset-4">
              what to do when nobody takes it
            </Link>
            .
          </>
        )}
      </Notice>
    );
  }
  return <ResultsView outcome={outcome} initialSaved={saved} />;
}

function Notice({ title, children, role }: { title: string; children: React.ReactNode; role?: "alert" }) {
  return (
    <div role={role} className="rounded-3xl bg-surface p-6 shadow-lift sm:p-8" data-notice>
      <h2 className="text-xl tracking-[-0.02em]">{title}</h2>
      <p className="mt-2 max-w-xl text-ink-2">{children}</p>
    </div>
  );
}

function Skeleton() {
  return (
    <div aria-hidden>
      <div className="h-5 w-28 rounded bg-paper-2" />
      <div className="mt-5 h-14 w-2/3 rounded-xl bg-paper-2" />
      <div className="mt-8 space-y-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-56 rounded-3xl bg-paper-2" />
        ))}
      </div>
    </div>
  );
}
