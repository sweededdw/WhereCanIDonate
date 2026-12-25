"use client";

// What the results page shows while the AI reads a search (src/lib/understand.ts).
// The page behind goes out of focus under a blur, and one panel holds the eye:
// "Thinking" with a light sweeping across it, the visitor's words with the ones
// the AI is working out drawn over in highlighter, and steps that tick off as
// they happen. If the AI finds a typo, the panel flashes "Did you mean" with the
// fixed words first. When the results are ready the panel lifts away and the blur
// clears off them.

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { tokens } from "@/lib/search";
import { changedWords } from "@/lib/typos";

const STEP_MS = 1100;

type Props = { text: string; unknown: string[]; where: string; /** The search with its typo fixed, once the AI has found one. */ meant: string | null };

export function ThinkingOverlay({ open, onSkip, ...props }: Props & { open: boolean; onSkip: () => void }) {
  // Stays mounted after `open` turns false, for the refocus, then leaves.
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  // The page behind doesn't scroll while it's out of focus.
  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [open]);

  if (!mounted) return null;
  return (
    <div
      className={`think-overlay ${open ? "is-open" : "is-leaving"}`}
      role={open ? "dialog" : undefined}
      aria-modal={open || undefined}
      aria-label={open ? (props.meant ? "Did you mean" : "Thinking") : undefined}
      aria-hidden={!open || undefined}
      onAnimationEnd={(e) => {
        if (!open && e.target === e.currentTarget) setMounted(false);
      }}
    >
      {/* A fresh panel per search, so its steps start over. */}
      <Panel key={props.text} {...props} open={open} onSkip={onSkip} />
    </div>
  );
}

function Panel({ text, unknown, where, meant, open, onSkip }: Props & { open: boolean; onSkip: () => void }) {
  const puzzling = new Set(unknown);
  // Split on spaces but keep them, so the sentence reads exactly as typed.
  const parts = text.split(/(\s+)/);
  const marked: string[] = [];
  for (const p of parts) {
    const t = tokens(p)[0];
    if (t && puzzling.has(t) && !marked.includes(p)) marked.push(p);
  }
  const subject = marked
    .map((w) => w.replace(/[^\p{L}\p{N}'’-]/gu, ""))
    .filter(Boolean)
    .slice(0, 3)
    .join(" ");

  const steps = [
    ...(subject ? [`What does “${subject}” usually mean?`] : []),
    "Working out which kinds of things that covers",
    "Matching them to what places take",
    `Looking for places ${where}`,
  ];
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), STEP_MS);
    return () => clearInterval(id);
  }, [steps.length]);
  // Once the results are in, every step is done.
  const at = open ? step : steps.length;

  // Only the open panel is the page's heading; a leaving one is just a picture.
  const Title = open ? "h1" : "p";
  let n = 0;
  if (meant) {
    const fixed = changedWords(text, meant);
    return (
      <section className="think-panel" aria-busy={open}>
        <Title className="page-title text-[clamp(2.5rem,1.9rem+2.6vw,3.75rem)]">Did you mean&hellip;</Title>
        <p className="think-meant mt-4 text-[clamp(1.5rem,1.2rem+1.4vw,2.25rem)] leading-tight font-medium tracking-[-0.03em] break-words">
          {meant.split(/(\s+)/).map((p, i) =>
            [...changedWords("", p)].some((w) => fixed.has(w)) ? (
              <mark key={i} className="think-word" style={{ "--i": n++ } as React.CSSProperties}>
                {p}
              </mark>
            ) : (
              <span key={i}>{p}</span>
            ),
          )}
          ?
        </p>
        <p className="mt-6 text-[15px] text-ink-2">Looking for places {where}</p>
        <p className="sr-only" role="status">
          {open ? `Did you mean ${meant}?` : ""}
        </p>
        <div className="mt-7 flex justify-end">
          <button type="button" onClick={onSkip} className="link-quiet text-sm text-ink-3" tabIndex={open ? 0 : -1}>
            No, search my exact words
          </button>
        </div>
      </section>
    );
  }
  return (
    <section className="think-panel" aria-busy={open}>
      <Title className="page-title text-[clamp(2.5rem,1.9rem+2.6vw,3.75rem)]">
        <span className="think-shimmer">Thinking</span>
        <span className="think-dots" aria-hidden>
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </span>
      </Title>

      <p className="mt-4 text-[clamp(1.0625rem,1rem+0.4vw,1.3125rem)] leading-snug tracking-[-0.02em] text-ink-2">
        &ldquo;
        {parts.map((p, i) =>
          marked.includes(p) ? (
            <mark key={i} className="think-word" style={{ "--i": n++ } as React.CSSProperties}>
              {p}
            </mark>
          ) : (
            <span key={i}>{p}</span>
          ),
        )}
        &rdquo;
      </p>

      <ol className="mt-6 space-y-2 text-[15px]" aria-label="What's happening">
        {steps.slice(0, Math.min(at, steps.length - 1) + 1).map((s, i) => {
          const current = i === at;
          return (
            <li key={s} className={`think-line flex items-center gap-3 ${current ? "text-ink" : "text-ink-3"}`}>
              {current ? (
                <span className="think-pip is-current" aria-hidden />
              ) : (
                <Check size={14} strokeWidth={2.5} className="-mx-[3px] shrink-0 text-yes" aria-hidden />
              )}
              {s}
            </li>
          );
        })}
      </ol>
      <p className="sr-only" role="status">
        {open ? steps[step] : ""}
      </p>

      <div className="mt-7 flex justify-end">
        <button type="button" onClick={onSkip} className="link-quiet text-sm text-ink-3" tabIndex={open ? 0 : -1}>
          Skip, search my exact words
        </button>
      </div>
    </section>
  );
}

/** The page behind the panel while it thinks: the shape of results, out of focus. */
export function GhostResults() {
  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_420px]" aria-hidden>
      <div>
        <div className="h-12 w-3/4 rounded-xl bg-paper-2" />
        <div className="mt-3 h-4 w-1/3 rounded-md bg-paper-2" />
        <div className="mt-8 space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-2xl bg-surface p-5 ring-1 ring-line">
              <div className="h-5 w-2/3 rounded-md bg-paper-2" />
              <div className="mt-3 h-3.5 w-1/2 rounded-md bg-paper-2" />
              <div className="mt-2 h-3.5 w-1/3 rounded-md bg-paper-2" />
              <div className="mt-5 flex gap-2">
                <div className="h-9 w-32 rounded-full bg-paper-2" />
                <div className="h-9 w-24 rounded-full bg-paper-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="hidden h-[70vh] rounded-2xl bg-paper-2 lg:block" />
    </div>
  );
}
