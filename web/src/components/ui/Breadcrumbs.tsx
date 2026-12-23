// Adapted from Watermelon UI's "breadcrumb-7": icon root, chevron separators,
// current page as plain text.

import Link from "next/link";
import { ChevronRight, House } from "lucide-react";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-2">
        <li>
          <Link href="/" className="grid h-7 w-7 place-items-center rounded-md hover:bg-paper-2 hover:text-ink" aria-label="Home">
            <House size={15} strokeWidth={2} />
          </Link>
        </li>
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            <ChevronRight size={14} className="text-ink-3" aria-hidden />
            {it.href ? (
              <Link href={it.href} className="rounded-md px-1.5 py-1 hover:bg-paper-2 hover:text-ink">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="max-w-[40ch] truncate px-1.5 py-1 font-medium text-ink">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
