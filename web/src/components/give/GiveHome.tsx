"use client";

// The front page's item finder: the pile (or, before it loads, nothing), the
// button grid and the Donating tray, all sharing one selection.

import type { ReactNode } from "react";
import { DonatingTray } from "./DonatingTray";
import { ItemGrid } from "./ItemGrid";
import { SelectionProvider } from "./selection";

export function GiveHome({ hero, pile }: { hero: ReactNode; pile?: ReactNode }) {
  return (
    <SelectionProvider>
      <section aria-labelledby="give-title" className="px-4 pt-4 sm:px-6">
        <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-paper-2 px-5 pt-14 sm:rounded-[3rem] sm:px-10 sm:pt-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_50%_0%,rgb(0_102_197/0.09),transparent)]"
          />
          {hero}
          {pile ?? <div className="h-10" />}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <section aria-labelledby="pick-title" id="pick" className="scroll-mt-24 pt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <h2 id="pick-title" className="text-2xl tracking-[-0.03em] sm:text-3xl">
              Or pick from the list
            </h2>
            <p className="text-sm text-ink-2">Pick as many as you like. We&rsquo;ll find places that take all of them.</p>
          </div>
          <ItemGrid />
        </section>
        {/* Sticky at the end of the section: it rides along the bottom of the
            screen while you browse, then settles here. */}
        <div className="sticky bottom-3 z-20 mt-8 sm:bottom-5">
          <DonatingTray />
        </div>
      </div>
    </SelectionProvider>
  );
}
