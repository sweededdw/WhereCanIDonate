// Adapted from Watermelon UI's "faq-1" accordion. Built on native <details>
// so it works without JavaScript; height animates via interpolate-size
// (globals.css) and the plus turns into a minus.

import { Plus } from "lucide-react";
import type { ReactNode } from "react";

export type FaqItem = { q: string; a: ReactNode };

export function Faq({ items, name = "faq" }: { items: FaqItem[]; name?: string }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.q} name={name} className="faq group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 outline-none [&::-webkit-details-marker]:hidden focus-visible:text-harbor">
            <span className="font-display text-lg font-semibold">{item.q}</span>
            <span
              aria-hidden
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 text-ink-2 transition-[background-color,color,rotate] duration-200 ease-out group-open:rotate-45 group-open:bg-ink group-open:text-paper group-hover:bg-ink/10 group-open:group-hover:bg-ink"
            >
              <Plus size={16} strokeWidth={2.25} />
            </span>
          </summary>
          <div className="max-w-2xl pb-6 text-ink-2">{item.a}</div>
        </details>
      ))}
    </div>
  );
}
