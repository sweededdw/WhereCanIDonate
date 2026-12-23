"use client";

// /find, in the browser: the list, saving, and (added in later steps) the
// map, the swipe deck and the printed receipt. Saved places live in the URL
// (?saved=id,id) so a list can be shared.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PlaceResult } from "@/lib/find";
import { ITEM_BY_ID } from "@/data/items";
import { placeName, saveRecent, whatLabel } from "@/lib/recent";
import { PlaceCard } from "./PlaceCard";

const PAGE = 12;

export type OkOutcome = {
  zip: string;
  town: string;
  origin: { lat: number; lng: number } | null;
  itemIds: string[];
  results: PlaceResult[];
  regional: PlaceResult[];
};

export function ResultsView({ outcome, initialSaved }: { outcome: OkOutcome; initialSaved: string[] }) {
  const { results, regional, itemIds } = outcome;
  const all = useMemo(() => [...results, ...regional], [results, regional]);
  const [saved, setSaved] = useState<string[]>(() => initialSaved.filter((id) => all.some((p) => p.id === id)));
  const [shown, setShown] = useState(PAGE);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const listRef = useRef<HTMLOListElement>(null);

  // Remember this search for the home page's personal folders ("Books, Brighton").
  const { zip, town } = outcome;
  const idsKey = itemIds.join(",");
  useEffect(() => {
    const items = idsKey.split(",").map((id) => ITEM_BY_ID.get(id)).filter((i) => !!i);
    if (!items.length) return;
    saveRecent({
      what: whatLabel(items.map((i) => i.name)),
      place: town ? placeName(town) : "Greater Boston",
      href: `/find?items=${idsKey}${zip ? `&zip=${zip}` : ""}`,
      icons: items.map((i) => i.icon).slice(0, 3),
    });
  }, [idsKey, zip, town]);

  // Mirror saved places into the URL without adding history entries.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (saved.length) url.searchParams.set("saved", saved.join(","));
    else url.searchParams.delete("saved");
    const next = `${url.pathname}?${url.searchParams.toString().replace(/%2C/g, ",")}`;
    if (next !== window.location.pathname + window.location.search) window.history.replaceState(window.history.state, "", next);
  }, [saved]);

  const toggleSave = useCallback(
    (id: string) => {
      const p = all.find((x) => x.id === id);
      setSaved((prev) => {
        const on = prev.includes(id);
        const next = on ? prev.filter((x) => x !== id) : [...prev, id];
        setStatus(`${p?.orgName ?? "Place"} ${on ? "removed from" : "saved to"} your list. ${next.length} saved.`);
        return next;
      });
    },
    [all],
  );

  function showMore() {
    const first = shown;
    setShown((n) => n + PAGE);
    // Move focus to the first new card so keyboard users don't lose their place.
    requestAnimationFrame(() => {
      const el = listRef.current?.children[first]?.querySelector<HTMLElement>("h3");
      el?.setAttribute("tabindex", "-1");
      el?.focus();
    });
  }

  if (!all.length) {
    return null;
  }

  return (
    <div>
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-2">
          <span className="tnum font-medium text-ink">{results.length}</span> {results.length === 1 ? "place" : "places"}, nearest first
          {saved.length > 0 && (
            <>
              {" "}· <span className="tnum font-medium text-ink">{saved.length}</span> saved
            </>
          )}
        </p>
      </div>

      {results.length > 0 && (
        <ol ref={listRef} role="list" className="flex flex-col gap-4" aria-label="Places, nearest first">
          {results.slice(0, shown).map((p, i) => (
            <li key={p.id}>
              <PlaceCard
                place={p}
                index={i}
                picked={itemIds}
                saved={saved.includes(p.id)}
                active={activeId === p.id}
                onToggleSave={toggleSave}
                onHover={setActiveId}
              />
            </li>
          ))}
        </ol>
      )}
      {shown < results.length && (
        <div className="mt-6 flex justify-center">
          <button type="button" className="btn btn-quiet h-11 px-5" onClick={showMore}>
            Show {Math.min(PAGE, results.length - shown)} more
          </button>
        </div>
      )}

      {regional.length > 0 && (
        <section aria-labelledby="regional-title" className="mt-12">
          <h2 id="regional-title" className="text-xl tracking-[-0.02em]">
            Mail-in and region-wide
          </h2>
          <p className="mt-1 text-sm text-ink-2">No trip needed: these take everything you picked by mail or pickup.</p>
          <ul role="list" className="mt-4 flex flex-col gap-4">
            {regional.map((p, i) => (
              <li key={p.id}>
                <PlaceCard place={p} index={i} picked={itemIds} saved={saved.includes(p.id)} active={false} onToggleSave={toggleSave} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
