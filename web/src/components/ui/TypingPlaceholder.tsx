"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

// Types example items into an empty search box, deletes them, and moves on to
// the next one, so people see the kinds of things they can search for.
// It sits over the input and ignores the pointer; screen readers skip it
// (the input has its own label). Reduced-motion users get the static text.

const TYPE_MS = 55;
const DELETE_MS = 28;
const HOLD_MS = 1500;
const GAP_MS = 350;

export function TypingPlaceholder({
  items,
  staticText,
  className = "",
}: {
  items: string[];
  staticText: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const word = items[index % items.length];
    let delay: number;
    let next: () => void;
    if (!deleting && shown.length < word.length) {
      delay = shown.length === 0 ? GAP_MS : TYPE_MS;
      next = () => setShown(word.slice(0, shown.length + 1));
    } else if (!deleting) {
      delay = HOLD_MS;
      next = () => setDeleting(true);
    } else if (shown.length > 0) {
      delay = DELETE_MS;
      next = () => setShown(word.slice(0, shown.length - 1));
    } else {
      delay = 0;
      next = () => {
        setDeleting(false);
        setIndex((i) => i + 1);
      };
    }
    const t = setTimeout(next, delay);
    return () => clearTimeout(t);
  }, [reduce, items, index, shown, deleting]);

  const holding = !deleting && shown.length === items[index % items.length].length;

  return (
    <span aria-hidden className={`pointer-events-none absolute inset-y-0 left-0 flex items-center whitespace-nowrap ${className}`}>
      {reduce ? (
        staticText
      ) : (
        <>
          {shown}
          <motion.span
            className="ml-px inline-block h-[1.1em] w-[2px] translate-y-[0.05em] rounded-full bg-current"
            // Solid while typing, blinking while the word rests.
            animate={holding ? { opacity: [1, 1, 0, 0] } : { opacity: 1 }}
            transition={holding ? { duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1], ease: "linear" } : { duration: 0 }}
          />
        </>
      )}
    </span>
  );
}
