"use client";

import Form from "next/form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { fmtMiles } from "@/lib/group";
import { lookupZip, milesBetween, type Point } from "@/lib/places";
import { fmtDate } from "@/lib/search";

export type NeedEntry = {
  orgId: string;
  name: string;
  items: string[];
  topics: string[];
  lastChecked: string;
  wishlistUrl: string | null;
  places: { id: string; name: string; town: string | null; lat: number; lng: number; mapped: boolean }[];
};

/** Short items ("canned tuna") read best as tags; sentences as lines. */
const SHORT = 40;
const TAGS_SHOWN = 10;

export function NeededListFromUrl(props: { entries: NeedEntry[]; topics: string[] }) {
  const zip = useSearchParams().get("zip");
  return <NeededList {...props} zip={zip} />;
}

export function NeededList({ entries, topics, zip }: { entries: NeedEntry[]; topics: string[]; zip: string | null }) {
  const [topic, setTopic] = useState<string | null>(null);
  const area = zip ? lookupZip(zip) : null;
  const origin: Point | null = area ? { lat: area.lat, lng: area.lng } : null;

  const rows = entries
    .filter((e) => !topic || e.topics.includes(topic))
    .map((e) => {
      if (!origin) return { e, place: e.places[0], miles: null as number | null };
      const mapped = e.places.filter((p) => p.mapped);
      if (!mapped.length) return { e, place: e.places[0], miles: null };
      const best = mapped
        .map((p) => ({ p, d: milesBetween(origin, p) }))
        .sort((a, b) => a.d - b.d)[0];
      return { e, place: best.p, miles: best.d };
    });
  if (origin) rows.sort((a, b) => (a.miles ?? Infinity) - (b.miles ?? Infinity));

  return (
    <>
      <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <Form action="/needed-now" className="flex w-full max-w-sm items-end gap-2">
          <label className="flex-1">
            <span className="text-sm font-medium text-ink-2">Sort by distance from</span>
            <input
              name="zip"
              defaultValue={zip ?? ""}
              placeholder="ZIP or town"
              autoComplete="postal-code"
              enterKeyHint="go"
              className="field mt-1.5 h-12"
            />
          </label>
          <button type="submit" className="btn btn-primary h-12 px-5">
            Sort
          </button>
        </Form>
      </div>
      {zip && !area && (
        <p className="mt-3 text-sm text-no" role="alert">
          We cover towns within about 30 miles of Boston. Try a ZIP like 02139 or a town like Newton.
        </p>
      )}
      {area && (
        <p className="mt-3 text-sm text-ink-2">
          Nearest to {area.town.replace(/\s*\(.*\)$/, "")} first.{" "}
          <Link href="/needed-now" className="font-medium text-harbor underline-offset-4 hover:underline">
            Clear
          </Link>
        </p>
      )}

      {topics.length > 1 && (
        <div role="group" aria-label="Show needs for" className="mt-8 flex flex-wrap gap-2">
          <button type="button" className="chip" aria-pressed={topic === null} onClick={() => setTopic(null)}>
            Everything
          </button>
          {topics.map((t) => (
            <button key={t} type="button" className="chip" aria-pressed={topic === t} onClick={() => setTopic(topic === t ? null : t)}>
              {t}
            </button>
          ))}
        </div>
      )}

      <p className="tnum mt-6 text-sm text-ink-3" aria-live="polite">
        {rows.length} {rows.length === 1 ? "group" : "groups"}
      </p>
      <ul className="mt-3 grid gap-4">
        {rows.map(({ e, place, miles }) => (
          <li key={e.orgId}>
            <NeedCard e={e} place={place} miles={miles} />
          </li>
        ))}
      </ul>
    </>
  );
}

function NeedCard({ e, place, miles }: { e: NeedEntry; place: NeedEntry["places"][number]; miles: number | null }) {
  const tags = e.items.filter((i) => i.length <= SHORT);
  const lines = e.items.filter((i) => i.length > SHORT);
  const tag = (t: string) => (
    <li key={t} className="rounded-full bg-paper-2 px-3 py-1 text-sm first-letter:uppercase">
      {t}
    </li>
  );
  const where = place.town ?? (place.mapped ? null : "Serves the whole area");
  return (
    <article className="rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-medium tracking-[-0.01em]">{e.name}</h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-ink-2">
            {where && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={14} aria-hidden />
                {where}
              </span>
            )}
            <span>Checked {fmtDate(e.lastChecked)}</span>
          </p>
        </div>
        {miles !== null && <span className="tnum shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-sm font-medium">{fmtMiles(miles)}</span>}
      </div>

      {tags.length > 0 && (
        <>
          <ul className="mt-4 flex flex-wrap gap-1.5">{tags.slice(0, TAGS_SHOWN).map(tag)}</ul>
          {tags.length > TAGS_SHOWN && (
            <details className="disclose group/more mt-1.5">
              <summary className="cursor-pointer list-none py-1 text-sm font-medium text-harbor [&::-webkit-details-marker]:hidden">
                <span className="group-open/more:hidden">Show {tags.length - TAGS_SHOWN} more</span>
                <span className="hidden group-open/more:inline">Show fewer</span>
              </summary>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">{tags.slice(TAGS_SHOWN).map(tag)}</ul>
            </details>
          )}
        </>
      )}
      {lines.length > 0 && (
        <ul className="mt-4 space-y-2 text-[15px] text-ink-2">
          {lines.map((l) => (
            <li key={l} className="relative pl-4 first-letter:uppercase">
              <span className="absolute top-[0.6em] left-0 size-1.5 rounded-full bg-accent" aria-hidden />
              {l}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href={`/places/${place.id}`} className="btn btn-soft h-10 px-4 text-sm">
          Where to drop off
          <ArrowRight size={15} aria-hidden />
        </Link>
        {e.wishlistUrl && (
          <a href={e.wishlistUrl} target="_blank" rel="noreferrer" className="btn btn-quiet h-10 px-4 text-sm">
            Their full wish list
            <ArrowUpRight size={15} aria-hidden />
          </a>
        )}
      </div>
    </article>
  );
}
