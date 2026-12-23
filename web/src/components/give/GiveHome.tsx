"use client";

// The front page's pick-from-a-list finder: category buttons that open their
// items underneath, and the Donating tray, sharing one selection.

import { DonatingTray } from "./DonatingTray";
import { ItemGrid } from "./ItemGrid";
import { SelectionProvider } from "./selection";

export function GiveHome() {
  return (
    <SelectionProvider>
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
