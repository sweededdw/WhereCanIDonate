"use client";

// Adapted from Watermelon UI's switch variants: a labelled toggle whose thumb
// springs across. Used where a filter is truly on/off ("Open now").

import { motion, MotionConfig } from "motion/react";
import { useId } from "react";

export function Switch({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <MotionConfig reducedMotion="user">
      <label htmlFor={id} className="group inline-flex cursor-pointer items-center gap-2.5 text-sm select-none">
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-harbor focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
            checked ? "justify-end bg-accent" : "justify-start bg-ink/20 group-hover:bg-ink/30"
          }`}
        >
          <motion.span
            layout
            transition={{ type: "spring", stiffness: 600, damping: 34 }}
            className="block h-5 w-5 rounded-full bg-surface shadow-[0_1px_3px_color-mix(in_srgb,var(--color-ink)_30%,transparent)]"
          />
        </button>
        <span>
          <span className="font-medium text-ink">{label}</span>
          {hint && <span className="ml-1.5 text-ink-3">{hint}</span>}
        </span>
      </label>
    </MotionConfig>
  );
}
