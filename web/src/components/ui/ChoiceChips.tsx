"use client";

// Motion adapted from Watermelon UI's "emoji-spree-choice-chips" (MIT,
// github.com/WatermelonCorp/watermellon-registry): chips spring when pressed and
// a pill slides in to count what's picked. Its emoji burst is left out on
// purpose: the look stays the grey pill that shimmers and turns white when
// picked (.btn-suggest in globals.css), with no icons.

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";

const spring = { type: "spring", stiffness: 420, damping: 22 } as const;

export function ChoiceChips({
  choices,
  isPicked,
  onToggle,
  onClear,
  centered = false,
}: {
  choices: string[];
  isPicked: (label: string) => boolean;
  onToggle: (label: string) => void;
  onClear: () => void;
  centered?: boolean;
}) {
  const reduce = useReducedMotion();
  const count = choices.filter(isPicked).length;

  return (
    <div>
      <div role="group" aria-label="Examples" className={`flex flex-wrap items-center gap-2 ${centered ? "justify-center" : ""}`}>
        {choices.map((label) => {
          const on = isPicked(label);
          return (
            <motion.button
              key={label}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(label)}
              initial={false}
              animate={on ? "on" : "off"}
              variants={{
                // A small overshoot as it turns white; none when it's dropped.
                on: { scale: reduce ? 1 : [0.94, 1.06, 1], transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
                off: { scale: 1 },
              }}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={{ scale: 0.93 }}
              transition={spring}
              // .btn shrinks on :active with CSS scale; motion handles the press here instead.
              className="btn btn-suggest h-10 px-4 text-[15px] active:scale-100 hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_6px_14px_-6px_color-mix(in_srgb,var(--color-ink)_25%,transparent)]"
            >
              {label}
            </motion.button>
          );
        })}
      </div>

      {/* The count pill: slides in once something is picked. */}
      <div className={`mt-4 flex h-9 ${centered ? "justify-center" : ""}`}>
        <AnimatePresence>
          {count > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="inline-flex items-center gap-1 rounded-full bg-surface py-1 pr-1 pl-4 text-sm text-ink-2 shadow-lift"
            >
              <span aria-live="polite" className="tnum">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={count}
                    initial={{ y: 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -8, opacity: 0 }}
                    transition={spring}
                    className="inline-block font-semibold text-ink"
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>{" "}
                picked
              </span>
              <button
                type="button"
                onClick={onClear}
                className="ml-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-ink-2 transition-[background-color,color,scale] duration-150 hover:bg-ink/5 hover:text-ink active:scale-[0.96]"
              >
                <X size={13} strokeWidth={2.5} aria-hidden />
                Clear
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
