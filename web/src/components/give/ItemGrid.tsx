"use client";

// The pick-from-a-list items: one row of category buttons, 8px apart. Click a
// category and its items open underneath as toggle buttons; click it again
// (or another category) to close it. Picks are kept in ./selection.tsx.

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { ITEMS, ITEM_CATEGORIES, itemIcon, type ItemCategoryId } from "@/data/items";
import { useSelection } from "./selection";

export function ItemGrid() {
  const { isSelected, toggle, selected } = useSelection();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<ItemCategoryId | null>(null);
  const baseId = useId();
  const panelId = `${baseId}-items`;
  const openCat = ITEM_CATEGORIES.find((c) => c.id === open);
  const items = open ? ITEMS.filter((i) => i.category === open) : [];

  return (
    <div>
      {/* One line: on narrow screens the row scrolls sideways rather than wrapping. */}
      <ul role="list" className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
        {ITEM_CATEGORIES.map((cat) => {
          const picked = ITEMS.filter((i) => i.category === cat.id && selected.includes(i.id)).length;
          const on = open === cat.id;
          return (
            <li key={cat.id} className="shrink-0">
              <button
                type="button"
                className="chip cat-chip whitespace-nowrap"
                aria-expanded={on}
                aria-controls={on ? panelId : undefined}
                onClick={() => setOpen(on ? null : cat.id)}
              >
                {cat.name}
                {picked > 0 && (
                  <span className="tnum rounded-full bg-primary px-1.5 text-xs leading-5 text-white">
                    {picked}
                    <span className="sr-only"> picked</span>
                  </span>
                )}
                <ChevronDown
                  size={15}
                  aria-hidden
                  className={`transition-transform duration-200 ${on ? "rotate-180" : ""}`}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <AnimatePresence initial={false} mode="wait">
        {openCat && (
          <motion.div
            key={openCat.id}
            id={panelId}
            role="region"
            aria-label={openCat.name}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="pt-4"
          >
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
