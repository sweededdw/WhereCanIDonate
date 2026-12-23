"use client";

// The same items as the pile, as real toggle buttons grouped by category.
// Pile and grid share one selection (see ./selection.tsx).

import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { ITEMS, ITEM_CATEGORIES, itemIcon } from "@/data/items";
import { useSelection } from "./selection";

export function ItemGrid() {
  const { isSelected, toggle, selected } = useSelection();
  const reduce = useReducedMotion();

  return (
    <div className="flex flex-col gap-8">
      {ITEM_CATEGORIES.map((cat) => {
        const items = ITEMS.filter((i) => i.category === cat.id);
        const picked = items.filter((i) => selected.includes(i.id)).length;
        const headingId = `cat-${cat.id}`;
        return (
          <section key={cat.id} aria-labelledby={headingId}>
            <h3 id={headingId} className="mb-3 flex items-center gap-2 text-sm font-medium tracking-[-0.01em] text-ink-2">
              {cat.name}
              {picked > 0 && (
                <span className="tnum rounded-full bg-primary px-2 py-0.5 text-xs text-white">
                  {picked}
                  <span className="sr-only"> picked</span>
                </span>
              )}
            </h3>
            <ul role="list" className="grid grid-cols-2 gap-2.5 min-[480px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {items.map((item) => {
                const on = isSelected(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(item.id)}
                      data-item={item.id}
                      className="item-tile group"
                    >
                      <motion.img
                        src={itemIcon(item)}
                        alt=""
                        width={44}
                        height={44}
                        draggable={false}
                        className="size-11 shrink-0"
                        animate={reduce ? undefined : { scale: on ? 1.12 : 1, rotate: on ? -6 : 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 22 }}
                      />
                      <span className="min-w-0 text-left leading-tight">
                        <span className="block text-[15px] font-medium">{item.name}</span>
                        {item.note && <span className="block text-xs text-ink-2">{item.note}</span>}
                      </span>
                      <span className="item-check" aria-hidden>
                        <Check size={13} strokeWidth={3} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
