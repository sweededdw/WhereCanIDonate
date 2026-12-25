"use client";

// Adapted from Watermelon UI's "fluid-tabs": a pill that slides between
// options on a shared layoutId. Restyled to this site's tokens, made a real
// radio group for keyboard and screen-reader users.

import { motion, MotionConfig } from "motion/react";
import { useId, useRef, type ReactNode } from "react";

export type Segment<T extends string> = { value: T; label: string; icon?: ReactNode; hint?: string };

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
  className = "",
}: {
  options: Segment<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        role="radiogroup"
        aria-label={label}
        className={`inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-paper-2 p-1 ring-1 ring-line ring-inset [scrollbar-width:none] ${className}`}
      >
        {options.map((o, i) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              title={o.hint}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`relative shrink-0 rounded-full outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-harbor ${
                size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2 text-sm"
              } ${active ? "text-ink" : "text-ink-2 hover:text-ink"}`}
            >
              {active && (
                <motion.span
                  layoutId={`seg-${id}`}
                  transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
                  className="absolute inset-0 rounded-full bg-accent shadow-[0_1px_2px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_2px_8px_-2px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] ring-1 ring-ink/10"
                />
              )}
              <span className={`relative z-10 flex items-center gap-1.5 ${active ? "font-semibold" : "font-medium"}`}>
                {o.icon}
                {/* Reserve the bold width so the row doesn't shift when selection changes. */}
                <span className="grid">
                  <span className="col-start-1 row-start-1 whitespace-nowrap">{o.label}</span>
                  <span aria-hidden className="invisible col-start-1 row-start-1 font-semibold whitespace-nowrap">
                    {o.label}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </MotionConfig>
  );
}
