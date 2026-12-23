// The sections the front page showed below the search bar (most needed, the coat
// drive, browse, sample listing, FAQ). The front page is now only the search bar;
// nothing renders this. Kept so the sections can be put back or moved to another page.
import Link from "next/link";
import { DaysLeft } from "@/components/Clock";
import { Faq } from "@/components/ui/Faq";
import { BROWSE_GROUPS, URGENT } from "@/lib/categories";
import { LOCATIONS } from "@/lib/search";

// The drive's listing IDs come from the research import, so look one up
// instead of hard-coding it.
const coatDrive = LOCATIONS.find((l) => l.season && /coats for kids/i.test(l.orgName));
const coatDriveHref = coatDrive ? `/places/${coatDrive.id}` : "/drives";

const FAQ = [
  {
    q: "How do you know a place will take my things?",
    a: "Listings come from each organization’s own website and other public sources, and each one shows when it was last checked. Rules change, so call ahead before hauling furniture across town.",
  },
  {
    q: "What if my things are stained, torn or broken?",
    a: "Most charities can’t use them, but textile recycling bins take worn fabric. Type “torn” or “stained” in your search, or pick “Worn out” as the condition. Wet or moldy items can’t go to either.",
  },
  {
    q: "Is my donation tax-deductible?",
    a: "Usually, if you give to a nonprofit and keep a receipt. Every listing says whether it’s a nonprofit, a city program or a for-profit business; gifts to a business aren’t deductible.",
  },
  {
    q: "Can someone pick it up?",
    a: "Some places collect larger donations, mostly furniture, for free; others charge. On the results page, choose “Free pickup” under How to give.",
  },
  {
    q: "Why isn’t a place I know listed?",
    a: "We started with the Boston metro and are still adding places. Suggest it and we’ll check it before it goes live.",
  },
  {
    q: "Do you take donations or money?",
    a: "No. WhereCanIDonate is a directory. We point you to the organizations, and you give to them directly.",
  },
];

export function HomeSections() {
  return (
    <>
      {/* Most needed + the active drive */}
      <section className="border-y border-line bg-surface/70">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-2xl font-medium">Most needed this winter</h2>
            <ul className="mt-6 divide-y divide-line">
              {URGENT.map((u) => (
                <li key={u.item}>
                  <Link
                    href={`/search?q=${encodeURIComponent(u.query)}`}
                    className="group flex items-baseline justify-between gap-6 py-4"
                  >
                    <span>
                      <span className="font-medium group-hover:underline">{u.item}</span>
                      <span className="mt-1 block text-sm text-ink-2">{u.why}</span>
                    </span>
                    <span className="shrink-0 text-sm text-harbor">Find places</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <aside className="self-start rounded-2xl bg-accent-soft p-6 ring-1 ring-accent/30">
            <h3 className="text-2xl font-medium">Coats for Kids &amp; Families</h3>
            <p className="mt-3 text-ink-2">
              Drop gently used coats, any size, at 150+ Anton&rsquo;s Cleaners, Jordan&rsquo;s and
              Rockland Trust locations. No vests, spring jackets, rips or broken zippers.
            </p>
            <p className="mt-5 flex items-baseline gap-3">
              <span className="font-display text-3xl font-semibold">
                <DaysLeft to="2027-01-09" fallback="Ends Jan 9" />
              </span>
              <span className="text-sm text-ink-2">Ends Jan 9, 2027</span>
            </p>
            <Link href={coatDriveHref} className="btn btn-accent mt-6 px-5 py-2.5">
              See drop-off rules
            </Link>
          </aside>
        </div>
      </section>

      {/* Browse */}
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="text-2xl font-medium">Or start from what you have</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
          {BROWSE_GROUPS.map((g) => (
            <Link key={g.label} href={`/search?q=${encodeURIComponent(g.query)}`} className="group">
              <span className="font-display text-lg font-semibold group-hover:text-harbor">{g.label}</span>
              <span className="mt-1 block text-sm text-ink-2">{g.examples}</span>
            </Link>
          ))}
        </div>
        <Link href="/categories" className="mt-8 inline-block text-harbor underline decoration-line-strong">
          Browse all categories
        </Link>
      </section>

      {/* What a listing tells you */}
      <section className="mx-auto mt-20 max-w-6xl px-5">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-medium">Know what they&rsquo;ll turn away before you go</h2>
            <p className="mt-4 max-w-md text-ink-2">
              Most donation lists stop at a name and an address. Every listing here says what the place
              takes, what it refuses, the condition it needs, how to hand things over, and when someone
              last checked.
            </p>
            <p className="mt-4 max-w-md text-ink-2">
              Torn or stained? Search for it anyway. City textile bins take worn fabric that charities can&rsquo;t use.
            </p>
            <Link href="/search?q=torn+towels" className="mt-6 inline-block text-harbor underline">
              See where worn-out textiles go
            </Link>
          </div>
          <SampleListing />
        </div>
      </section>
      <section className="mx-auto mt-24 max-w-6xl px-5">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-2xl font-medium">Before you load the car</h2>
            <p className="mt-3 max-w-xs text-ink-2">Common questions about giving things away in the Boston area.</p>
          </div>
          <Faq items={FAQ} />
        </div>
      </section>
    </>
  );
}

function SampleListing() {
  return (
    <figure className="rounded-2xl bg-surface p-6 shadow-pop ring-1 ring-line">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-xl font-semibold">St. Francis House</p>
          <p className="mt-1 text-sm text-ink-2">39 Boylston St, Boston · Nonprofit</p>
        </div>
        <span className="tnum text-sm text-ink-2">0.6 mi</span>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-yes">Takes</p>
          <p className="mt-1 text-sm">Adult clothing, professional clothing</p>
        </div>
        <div>
          <p className="text-sm font-medium text-no">Won&rsquo;t take</p>
          <p className="mt-1 text-sm">Kids&rsquo; clothing, costumes, used socks or underwear</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2 text-sm">
        <span className="chip">Drop-off</span>
        <span className="chip">Free pickup</span>
        <span className="chip">Used is fine</span>
      </div>
      <p className="mt-5 border-t border-line pt-4 text-sm text-ink-2">
        Drop-off Mon, Wed, Thu 8am–2pm · <span className="text-warn">Not verified yet</span>
      </p>
      <figcaption className="sr-only">Example listing</figcaption>
    </figure>
  );
}
