import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { itemQuery, searchHref } from "@/data/taxonomy";

// A group whose items are kinds of thing (one sport each) rather than single
// items. Each tile names the kind, lists what counts, and opens the search for
// places that take it. Tiles with no places yet render muted, not as links.
export function SubcategoryTiles({
  items,
  includes,
  linked,
}: {
  items: string[];
  includes: Record<string, string>;
  /** Labels that have at least one place. Omit to link every tile. */
  linked?: Set<string>;
}) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {items.map((label) => {
        const sub = includes[label];
        const on = !linked || linked.has(label);
        return (
          <li key={label}>
            {on ? (
              <Link
                href={searchHref(itemQuery(label))}
                className="group/tile flex h-full items-center gap-3 rounded-2xl bg-surface px-4 py-3 ring-1 ring-line transition-[background-color,box-shadow,scale] duration-150 ease-out hover:bg-surface-hover hover:ring-line-strong active:scale-[0.98]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium text-ink">{label}</span>
                  {sub && <span className="mt-0.5 block text-sm text-ink-3">{sub}</span>}
                </span>
                <ArrowRight
                  size={16}
                  aria-hidden
                  className="shrink-0 text-harbor transition-transform duration-150 ease-out group-hover/tile:translate-x-0.5"
                />
              </Link>
            ) : (
              <span className="flex h-full flex-col rounded-2xl border border-dashed border-line-strong px-4 py-3 text-ink-3">
                <span className="text-[15px]">{label}</span>
                <span className="mt-0.5 text-sm">No places listed yet</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
