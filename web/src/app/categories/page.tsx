import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Disclosure, NeededNow } from "@/components/ui/Disclosure";
import { SubcategoryTiles } from "./SubcategoryTiles";
import {
  TAXONOMY,
  hasUrgent,
  isComingLater,
  itemCount,
  itemQuery,
  searchHref,
  type BrowseCategory,
} from "@/data/taxonomy";

export const metadata: Metadata = {
  title: "Browse all categories",
  description:
    "Every kind of thing you can give away, from winter coats to yard tools. Pick a category to see all the items in it.",
};

// A short list of categories; each opens in place to show its items, and
// every item is one tap from a search. The full page per category stays at
// /categories/[slug] for links and search engines.
export default function CategoriesPage() {
  const goods = TAXONOMY.filter((c) => c.kind === "goods");
  const other = TAXONOMY.filter((c) => c.kind === "other");
  const total = TAXONOMY.reduce((n, c) => n + itemCount(c), 0);

  return (
    <div className="mx-auto max-w-3xl px-5 pt-14">
      <h1 className="page-title">Browse everything you can give</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-2">
        Open a category to see what&rsquo;s in it. Tap an item to find places near you that take it.
      </p>
      <p className="tnum mt-3 text-sm text-ink-3">
        {total} items in {TAXONOMY.length} categories
      </p>

      <CategoryList label="Things" categories={goods} />
      <CategoryList label="More ways to give" note="Most of these aren't covered yet. The lists show what's planned." categories={other} />
    </div>
  );
}

function CategoryList({ label, note, categories }: { label: string; note?: string; categories: BrowseCategory[] }) {
  return (
    <section className="mt-14">
      <h2 className="text-sm font-medium text-ink-2">{label}</h2>
      {note && <p className="mt-1 text-sm text-ink-3">{note}</p>}
      <div className="mt-2 border-t border-line">
        {categories.map((c) => (
          <Disclosure
            key={c.slug}
            id={c.slug}
            name="category"
            title={c.name}
            sub={c.examples}
            meta={
              isComingLater(c) ? (
                <span className="text-ink-3">Coming later</span>
              ) : hasUrgent(c) ? (
                <NeededNow />
              ) : (
                <span className="tnum text-ink-3">{itemCount(c)} items</span>
              )
            }
          >
            <CategoryItems c={c} />
          </Disclosure>
        ))}
      </div>
    </section>
  );
}

function CategoryItems({ c }: { c: BrowseCategory }) {
  return (
    <div className="grid gap-5">
      {c.rule && <p className="text-sm text-ink-2">{c.rule}</p>}
      {c.groups.map((g) => (
        <div key={g.name}>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium">
            {g.name}
            {g.status === "urgent" && <NeededNow />}
            {g.status === "later" && <span className="font-normal text-ink-3">Coming later</span>}
          </p>
          {g.note && <p className="mt-0.5 text-sm text-ink-3">{g.note}</p>}
          {g.includes && g.status !== "later" ? (
            <div className="mt-2">
              <SubcategoryTiles items={g.items} includes={g.includes} />
            </div>
          ) : (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {g.items.map((item) =>
                g.status === "later" ? (
                  <span key={item} className="rounded-full px-3 py-1.5 text-sm text-ink-3 ring-1 ring-line">
                    {item}
                  </span>
                ) : (
                  <Link key={item} href={searchHref(itemQuery(item))} className="btn btn-soft h-8 px-3 text-sm">
                    {item}
                  </Link>
                ),
              )}
            </div>
          )}
        </div>
      ))}
      <Link href={`/categories/${c.slug}`} className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-harbor hover:underline">
        Full {c.name.toLowerCase()} page
        <ArrowRight size={15} aria-hidden />
      </Link>
    </div>
  );
}
