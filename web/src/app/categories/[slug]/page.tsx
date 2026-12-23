import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  TAXONOMY,
  TAXONOMY_BY_SLUG,
  itemCount,
  itemQuery,
  searchHref,
  type ItemGroup,
} from "@/data/taxonomy";
import { placeCount } from "../places";
import { SubcategoryTiles } from "../SubcategoryTiles";
import { NeededNow } from "@/components/ui/Disclosure";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return TAXONOMY.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = TAXONOMY_BY_SLUG.get(slug);
  if (!category) return {};
  return {
    title: category.name,
    description: `${category.blurb} See every item in this category and find places that take it.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = TAXONOMY_BY_SLUG.get(slug);
  if (!category) notFound();

  const index = TAXONOMY.indexOf(category);
  const prev = TAXONOMY[index - 1];
  const next = TAXONOMY[index + 1];
  const count = itemCount(category);
  // An item is a button only when at least one place takes it, so a tap
  // never lands on an empty search.
  const groups = category.groups.map((group) => ({
    group,
    items: group.items.map((label) => ({
      label,
      linked: group.status !== "later" && placeCount(label) > 0,
    })),
  }));
  const linkedCount = groups.reduce((n, g) => n + g.items.filter((i) => i.linked).length, 0);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 sm:pt-14">
      <Link href="/categories" className="text-sm text-harbor hover:underline">
        ← All categories
      </Link>

      <h1 className="mt-6 max-w-3xl page-title">
        {category.name}
      </h1>
      <p className="mt-4 max-w-xl text-lg text-ink-2">{category.blurb}</p>
      {category.rule ? (
        <p className="mt-3 max-w-xl font-medium">{category.rule}</p>
      ) : null}
      <p className="tnum mt-4 text-sm text-ink-3">
        {count} items in {category.groups.length}{" "}
        {category.groups.length === 1 ? "group" : "groups"}.
        {linkedCount === 0
          ? " No places listed yet."
          : linkedCount === count
            ? " Tap an item to find places that take it."
            : " Tap an item to find places that take it. Greyed-out items have no place listed yet."}
      </p>

      <div className="mt-10 divide-y divide-line border-y border-line">
        {groups.map(({ group, items }) => (
          <GroupSection key={group.name} group={group} items={items} />
        ))}
      </div>

      <nav
        aria-label="Other categories"
        className="mt-10 flex items-start justify-between gap-6 text-sm"
      >
        {prev ? (
          <Link href={`/categories/${prev.slug}`} className="group max-w-[45%]">
            <span className="text-ink-3">Previous</span>
            <span className="mt-1 block font-display text-lg font-semibold group-hover:text-harbor">
              {prev.name}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/categories/${next.slug}`} className="group max-w-[45%] text-right">
            <span className="text-ink-3">Next</span>
            <span className="mt-1 block font-display text-lg font-semibold group-hover:text-harbor">
              {next.name}
            </span>
          </Link>
        ) : null}
      </nav>

      <section className="mt-16" aria-labelledby="all-categories">
        <h2 id="all-categories" className="text-2xl font-medium">
          All categories
        </h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {TAXONOMY.map((c) => (
            <li key={c.slug}>
              {c.slug === category.slug ? (
                // Not .chip: its background is unlayered CSS and would win
                // over the bg-ink utility.
                <span
                  aria-current="page"
                  className="inline-flex items-center rounded-full bg-ink px-[0.8rem] py-1.5 text-sm text-paper"
                >
                  {c.name}
                </span>
              ) : (
                <Link href={`/categories/${c.slug}`} className="chip">
                  {c.name}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function GroupSection({
  group,
  items,
}: {
  group: ItemGroup;
  items: { label: string; linked: boolean }[];
}) {
  const later = group.status === "later";
  const noneLinked = !later && items.every((i) => !i.linked);
  return (
    <section className="grid gap-x-10 gap-y-4 py-8 md:grid-cols-[15rem_1fr]">
      <div>
        <h2 className="text-xl font-medium">{group.name}</h2>
        {group.status === "urgent" ? (
          <p className="mt-1.5 text-sm">
            <NeededNow />
          </p>
        ) : later ? (
          <p className="mt-1.5 text-sm text-ink-3">Coming later</p>
        ) : null}
        {noneLinked ? (
          <p className="mt-1.5 text-sm text-ink-3">No places listed yet</p>
        ) : null}
        {group.note ? <p className="mt-2 text-sm text-ink-2">{group.note}</p> : null}
      </div>

      {group.includes && !later ? (
        <SubcategoryTiles
          items={items.map((i) => i.label)}
          includes={group.includes}
          linked={new Set(items.filter((i) => i.linked).map((i) => i.label))}
        />
      ) : (
        <ul className="flex flex-wrap content-start gap-2">
          {items.map(({ label, linked }) => (
            <li key={label}>
              {linked ? (
                <Link href={searchHref(itemQuery(label))} className="chip">
                  {label}
                </Link>
              ) : (
                <span className="inline-flex rounded-full border border-dashed border-line-strong px-3 py-1.5 text-sm text-ink-3">
                  {label}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
