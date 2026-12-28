"use client";

// One result: everything needed to decide and to go. Fields the source didn't
// give are left empty with "Call to confirm" rather than guessed.

import { forwardRef } from "react";
import { Bookmark, BookmarkCheck, Clock, ExternalLink, Navigation, Phone, Truck, TriangleAlert } from "lucide-react";
import { ITEM_BY_ID, itemIcon } from "@/data/items";
import type { PlaceResult } from "@/lib/find";
import { fmtChecked, fmtMiles, hostOf, methodsLine } from "@/lib/give-format";

export const PlaceCard = forwardRef<
  HTMLElement,
  {
    place: PlaceResult;
    index: number;
    picked: string[];
    saved: boolean;
    active: boolean;
    onToggleSave: (id: string) => void;
    onHover?: (id: string | null) => void;
    onShowOnMap?: (id: string) => void;
  }
>(function PlaceCard({ place: p, index, picked, saved, active, onToggleSave, onHover, onShowOnMap }, ref) {
  const titleId = `place-${p.id}`;
  const takesPicked = p.accepts.filter((id) => picked.includes(id));
  const takesOther = p.accepts.filter((id) => !picked.includes(id));
  return (
    <article
      ref={ref}
      aria-labelledby={titleId}
      data-place={p.id}
      data-active={active || undefined}
      className="place-card"
      onPointerEnter={() => onHover?.(p.id)}
      onPointerLeave={() => onHover?.(null)}
    >
      <div className="flex items-start gap-3">
        {!p.regional && (
          <button
            type="button"
            className="place-num"
            aria-label={`Show ${p.orgName} on the map`}
            onClick={() => onShowOnMap?.(p.id)}
            tabIndex={onShowOnMap ? 0 : -1}
          >
            {index + 1}
          </button>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 id={titleId} className="text-lg leading-snug tracking-[-0.02em]">
              {p.orgName}
              {p.name && <span className="block text-[15px] font-normal text-ink-2">{p.name}</span>}
            </h3>
            {p.miles !== null && (
              <span className="tnum shrink-0 rounded-full bg-paper px-2.5 py-1 text-sm font-medium">{fmtMiles(p.miles)}</span>
            )}
          </div>
          <p className="mt-1 text-[15px] text-ink-2">
            {p.regional ? (
              <>Serves {p.town || "all of Greater Boston"}</>
            ) : p.address ? (
              <>
                {p.address}, {p.town}
                {p.approx && <span className="text-warn"> · approximate pin</span>}
              </>
            ) : (
              <>
                {p.town} · <span className="text-warn">exact address not listed. Call to confirm.</span>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <ul role="list" className="flex flex-wrap items-center gap-1.5" aria-label="Takes">
          {takesPicked.map((id) => {
            const item = ITEM_BY_ID.get(id)!;
            return (
              <li key={id} className="take-chip take-chip-on">
                {/* eslint-disable-next-line @next/next/no-img-element -- small decorative icon */}
                <img src={itemIcon(item)} alt="" width={20} height={20} className="size-5" />
                {item.name}
              </li>
            );
          })}
          {takesOther.slice(0, 6).map((id) => {
            const item = ITEM_BY_ID.get(id)!;
            return (
              <li key={id} className="take-chip" title={`Also takes ${item.name.toLowerCase()}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- small decorative icon */}
                <img src={itemIcon(item)} alt="" width={18} height={18} className="size-[18px]" />
                <span className="sr-only">{item.name}</span>
              </li>
            );
          })}
          {takesOther.length > 6 && <li className="text-xs text-ink-2">+{takesOther.length - 6} more</li>}
        </ul>
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-2 text-[15px] sm:grid-cols-2">
        <div className="flex gap-2">
          <dt className="shrink-0 pt-0.5 text-ink-3">
            <Clock size={16} aria-hidden />
            <span className="sr-only">Hours</span>
          </dt>
          <dd className={p.hours ? "" : "text-warn"}>{p.hours ?? "Hours not listed. Call to confirm."}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 pt-0.5 text-ink-3">
            <Truck size={16} aria-hidden />
            <span className="sr-only">How to give</span>
          </dt>
          <dd>{methodsLine(p.methods) || "Call to confirm"}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 pt-0.5 text-ink-3">
            <Phone size={16} aria-hidden />
            <span className="sr-only">Phone</span>
          </dt>
          <dd>
            {p.phone ? (
              <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} className="link-quiet tnum">
                {p.phone}
              </a>
            ) : (
              <span className="text-ink-2">No phone listed. Check the website.</span>
            )}
          </dd>
        </div>
        {p.feeNote && (
          <div className="flex gap-2 sm:col-span-2">
            <dt className="shrink-0 text-ink-3">Cost</dt>
            <dd>{p.feeNote}</dd>
          </div>
        )}
      </dl>

      {p.cautions.length > 0 && (
        <ul role="list" className="mt-3 space-y-1 text-sm">
          {p.cautions.map((c) => (
            <li key={c} className="flex gap-2 text-warn">
              <TriangleAlert size={15} className="mt-0.5 shrink-0" aria-hidden />
              {c}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={`btn h-10 px-4 text-sm ${saved ? "btn-primary" : "btn-quiet"}`}
          aria-pressed={saved}
          onClick={() => onToggleSave(p.id)}
        >
          {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
          {saved ? "Saved" : "Save"}
          <span className="sr-only"> {p.orgName}</span>
        </button>
        {p.directionsUrl && (
          <a href={p.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-soft h-10 px-4 text-sm">
            <Navigation aria-hidden />
            Directions
            <span className="sr-only"> to {p.orgName} (opens in a new tab)</span>
          </a>
        )}
        {p.website && (
          <a href={p.website} target="_blank" rel="noopener noreferrer" className="btn btn-soft h-10 px-4 text-sm">
            <ExternalLink aria-hidden className="nudge-ne" />
            Website
            <span className="sr-only"> of {p.orgName} (opens in a new tab)</span>
          </a>
        )}
      </div>

      <p className="mt-4 border-t border-line pt-3 text-xs text-ink-3">
        From{" "}
        <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink-2">
          {hostOf(p.sourceUrl)}
        </a>
        , checked {fmtChecked(p.checked)}
        {p.moreLocations > 0 && (
          <>
            {" "}· {p.moreLocations} more {p.moreLocations === 1 ? "location" : "locations"} farther away
          </>
        )}
      </p>
    </article>
  );
});
