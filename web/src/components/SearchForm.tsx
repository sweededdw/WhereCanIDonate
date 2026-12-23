"use client";

import { useRouter } from "next/navigation";
import { LoaderCircle, LocateFixed, Search } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { lookupZip } from "@/lib/places";

const AREA_ERROR = "We cover towns within about 30 miles of Boston. Try a ZIP like 02139 or a town like Newton.";
import { TypingPlaceholder } from "@/components/ui/TypingPlaceholder";
import { ChoiceChips } from "@/components/ui/ChoiceChips";

const SUGGESTIONS = ["Winter coat", "Kids' clothes", "Couch", "Paperbacks", "Canned food", "Crib", "Bike", "Torn towels"];
// What the empty box types out on the front page. Each one returns results.
const DEMO_ITEMS = [
  "a winter coat",
  "a couch",
  "40 paperbacks",
  "a crib",
  "canned food",
  "kids' clothes",
  "an old laptop",
  "a bike",
  "torn towels",
];
const STATIC_PLACEHOLDER = "a winter coat, a couch, 40 paperbacks…";

export function SearchForm({
  initialQ = "",
  initialZip = "",
  size = "lg",
  showSuggestions = true,
  demo = size === "lg",
}: {
  initialQ?: string;
  initialZip?: string;
  size?: "lg" | "sm";
  showSuggestions?: boolean;
  /** Type example items into the empty item box. */
  demo?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);
  const [zip, setZip] = useState(initialZip);
  const [zipError, setZipError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [locating, setLocating] = useState(false);
  const [itemFocused, setItemFocused] = useState(false);
  const itemRef = useRef<HTMLInputElement>(null);
  // True from the click until the results page has rendered.
  const [navigating, startNavigation] = useTransition();

  function go(params: Record<string, string>) {
    const sp = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    startNavigation(() => router.push(`/search?${sp.toString()}`));
  }

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (zip.trim() && !lookupZip(zip)) {
      setZipError(AREA_ERROR);
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }
    setZipError(null);
    go({ q: q.trim(), zip: lookupZip(zip)?.zip ?? "" });
  }

  function useMyLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        go({ q: q.trim(), lat: pos.coords.latitude.toFixed(4), lng: pos.coords.longitude.toFixed(4) });
      },
      () => {
        setLocating(false);
        setZipError("Couldn't get your location. Type a ZIP instead.");
      },
      { timeout: 8000 },
    );
  }

  const lg = size === "lg";

  // The examples are toggles: pick several, click one again to drop it. The item
  // box is the single source of truth ("couch, crib"), so typing there and
  // clicking examples stay in step, and anything typed by hand is kept.
  const parts = q.split(",").map((p) => p.trim()).filter(Boolean);
  const picked = new Set(parts.map((p) => p.toLowerCase()));
  function toggle(label: string) {
    const key = label.toLowerCase();
    const next = picked.has(key) ? parts.filter((p) => p.toLowerCase() !== key) : [...parts, label];
    setQ(next.join(", "));
  }
  const typing = demo && !q && !itemFocused;
  const inputText = lg ? "text-xl sm:text-[1.375rem]" : "text-lg";

  return (
    <div>
      <form
        onSubmit={submit}
        className={`flex flex-col gap-1 rounded-[2rem] bg-surface p-2 shadow-lift sm:flex-row sm:items-stretch sm:rounded-full ${lg ? "sm:p-2.5 sm:pl-4" : "sm:pl-3"}`}
      >
        <label className="flex flex-1 cursor-text items-center gap-3 rounded-full px-4 py-2.5 transition-colors focus-within:bg-paper-2">
          <span className={`shrink-0 text-ink-3 ${lg ? "text-lg" : "text-base"}`}>I have</span>
          <span className="relative min-w-0 flex-1">
            <input
              ref={itemRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setItemFocused(true)}
              onBlur={() => setItemFocused(false)}
              placeholder={typing ? "" : STATIC_PLACEHOLDER}
              aria-label="What are you giving?"
              className={`w-full bg-transparent font-medium tracking-[-0.03em] outline-none placeholder:text-ink-3/60 ${inputText}`}
            />
            {typing && (
              <TypingPlaceholder
                items={DEMO_ITEMS}
                staticText={STATIC_PLACEHOLDER}
                className={`font-medium tracking-[-0.03em] text-ink-3/60 ${inputText}`}
              />
            )}
          </span>
        </label>
        <div className="my-2 hidden w-px self-stretch bg-line sm:block" />
        <label className={`flex cursor-text items-center gap-3 rounded-full px-4 py-2.5 transition-colors focus-within:bg-paper-2 sm:w-56 ${shake ? "shake" : ""}`}>
          <span className={`shrink-0 text-ink-3 ${lg ? "text-lg" : "text-base"}`}>near</span>
          <input
            value={zip}
            onChange={(e) => {
              setZip(e.target.value);
              if (zipError) setZipError(null);
            }}
            onBlur={() => zip.trim() && !lookupZip(zip) && setZipError(AREA_ERROR)}
            autoComplete="postal-code"
            enterKeyHint="search"
            placeholder="ZIP or town"
            aria-label="ZIP code or town"
            aria-invalid={!!zipError}
            className={`tnum w-full bg-transparent font-medium tracking-[-0.03em] outline-none placeholder:text-ink-3/60 ${inputText} ${zipError ? "text-no" : ""}`}
          />
        </label>
        <button
          type="submit"
          aria-busy={navigating}
          className={`btn btn-primary ${lg ? "h-14 px-8 text-lg" : "h-12 px-6"}`}
        >
          {/* Watermelon "Run Action": the icon turns into a spinner while it works; the label stays put. */}
          {navigating ? (
            <LoaderCircle strokeWidth={2.25} aria-hidden className="animate-spin" />
          ) : (
            <Search strokeWidth={2.25} aria-hidden className="nudge-pop" />
          )}
          Find places
        </button>
      </form>

      <div className={`mt-3 flex min-h-6 flex-wrap items-center gap-x-4 gap-y-2 px-4 text-sm ${lg ? "justify-center" : ""}`}>
        {zipError ? (
          <p className="text-no" role="alert">{zipError}</p>
        ) : (
          <button
            type="button"
            onClick={useMyLocation}
            disabled={locating}
            className="-mx-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-ink-2 transition-[background-color,color,scale] duration-150 hover:bg-ink/5 hover:text-ink active:scale-[0.97] disabled:opacity-70"
          >
            <LocateFixed size={15} aria-hidden className={locating ? "animate-spin [animation-duration:2s]" : ""} />
            {locating ? "Finding you…" : "Use my location instead"}
          </button>
        )}
      </div>

      {showSuggestions && (
        <div className="mt-6">
          <ChoiceChips
            choices={SUGGESTIONS}
            isPicked={(label) => picked.has(label.toLowerCase())}
            onToggle={toggle}
            onClear={() => setQ(parts.filter((p) => !SUGGESTIONS.some((s) => s.toLowerCase() === p.toLowerCase())).join(", "))}
            centered={lg}
          />
        </div>
      )}
    </div>
  );
}
