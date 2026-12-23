import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ResultRow } from "@/components/ResultRow";
import { CATEGORIES, CATEGORY_BY_SLUG, descendants } from "@/lib/categories";
import { TOWNS, milesBetween } from "@/lib/places";
import { LOCATIONS } from "@/lib/search";

// Programmatic SEO pages: one per top-level category × town.
// Targets searches like "donate books cambridge" or "where to donate furniture boston".

const TOP = CATEGORIES.filter((c) => c.parent === null);

function placesFor(categorySlug: string, townSlug: string) {
  const town = TOWNS.find((t) => t.slug === townSlug);
  const cat = CATEGORY_BY_SLUG.get(categorySlug);
  if (!town || !cat) return null;
  const slugs = new Set([cat.slug, ...descendants(cat.slug)]);
  const results = LOCATIONS.filter((l) => l.categories.some((c) => slugs.has(c)))
    .map((loc) => ({
      loc,
      miles: loc.precision === "region" ? null : milesBetween(town.center, loc),
      caution: null,
    }))
    .filter((r) => r.miles === null || r.miles < 15)
    .sort((a, b) => (a.miles ?? 99) - (b.miles ?? 99));
  return { town, cat, results, matched: [...slugs] };
}

export function generateStaticParams() {
  return TOP.flatMap((c) =>
    TOWNS.map((t) => ({ category: c.slug, town: t.slug })),
  ).filter((p) => (placesFor(p.category, p.town)?.results.length ?? 0) > 0);
}

export async function generateMetadata({ params }: PageProps<"/donate/[category]/[town]">): Promise<Metadata> {
  const { category, town } = await params;
  const d = placesFor(category, town);
  if (!d) return {};
  return {
    title: `Where to donate ${d.cat.name.toLowerCase()} in ${d.town.name}`,
    description: `${d.results.length} places near ${d.town.name}, MA that take ${d.cat.name.toLowerCase()}, with what each one refuses and how to drop off.`,
  };
}

export default function DonatePage({ params }: PageProps<"/donate/[category]/[town]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-5 pt-14"><div className="mt-10 h-12 w-96 max-w-full rounded-lg bg-paper-2" /></div>}>
      <DonateBody params={params} />
    </Suspense>
  );
}

async function DonateBody({ params }: { params: Promise<{ category: string; town: string }> }) {
  const { category, town } = await params;
  const d = placesFor(category, town);
  if (!d) notFound();
  const otherTowns = TOWNS.filter((t) => t.slug !== town && (placesFor(category, t.slug)?.results.length ?? 0) > 0);
  const otherCats = TOP.filter((c) => c.slug !== category && (placesFor(c.slug, town)?.results.length ?? 0) > 0);

  return (
    <div className="mx-auto max-w-4xl px-5 pt-14">
      <nav className="text-sm text-ink-2">
        <Link href="/" className="hover:text-ink">Home</Link> / Donate {d.cat.name.toLowerCase()} / {d.town.name}
      </nav>
      <h1 className="mt-4 page-title">
        Where to donate {d.cat.name.toLowerCase()} in {d.town.name}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-2">
        <span className="tnum">{d.results.length}</span> places in and around {d.town.name} take {d.cat.name.toLowerCase()}.
        Check what each one turns away before you go.
      </p>
      <Link href={`/search?q=${encodeURIComponent(d.cat.aliases[0] ?? d.cat.name)}`} className="btn btn-accent mt-6 px-5 py-2.5">
        Search from your ZIP or town
      </Link>

      <ol className="mt-10 space-y-4">
        {d.results.map((r) => (
          <li key={r.loc.id}>
            <ResultRow result={r} matched={d.matched} active={false} />
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-10 sm:grid-cols-2">
        <div>
          <h2 className="text-lg font-medium">{d.cat.name} in nearby towns</h2>
          <ul className="mt-3 space-y-1.5">
            {otherTowns.map((t) => (
              <li key={t.slug}>
                <Link href={`/donate/${category}/${t.slug}`} className="text-harbor underline decoration-line-strong">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-medium">Other things to donate in {d.town.name}</h2>
          <ul className="mt-3 space-y-1.5">
            {otherCats.map((c) => (
              <li key={c.slug}>
                <Link href={`/donate/${c.slug}/${town}`} className="text-harbor underline decoration-line-strong">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
