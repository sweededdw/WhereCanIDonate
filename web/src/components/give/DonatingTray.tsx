"use client";

// The Donating tray: what's been picked, plus the ZIP (or "use my location")
// and the button that opens the results. It's a plain GET form to /find, so
// it still submits without JavaScript; with it, we check the ZIP first.

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, LocateFixed, X } from "lucide-react";
import { ITEM_BY_ID, itemIcon } from "@/data/items";
import { lookupZip, nearestZip, zipStatus } from "@/lib/places";
import { useSelection } from "./selection";

export function DonatingTray() {
  const { selected, remove, clear, zip, setZip } = useSelection();
  const router = useRouter();
  const reduce = useReducedMotion();
  const [error, setError] = useState<string | null>(null);
  const [geo, setGeo] = useState<{ state: "idle" | "busy" | "done" | "error"; msg: string }>({ state: "idle", msg: "" });
  const zipId = useId();
  const errId = useId();
  const geoId = useId();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!selected.length) {
      setError("Pick at least one item first: open a category and tap what you’re giving.");
      return;
    }
    // The ZIP is optional: left empty, /find lists every place by name.
    const status = zip.trim() ? zipStatus(zip) : "ok";
    if (status !== "ok") {
      setError(
        status === "outside"
          ? `${zip.trim()} is outside the area we cover so far. We list places in Greater Boston, about 30 miles around the city.`
          : "Enter a 5-digit ZIP code, like 02467, or a town name, like Newton.",
      );
      document.getElementById(zipId)?.focus();
      return;
    }
    setError(null);
    const z = zip.trim() ? lookupZip(zip)!.zip : "";
    router.push(`/find?items=${selected.join(",")}${z ? `&zip=${z}` : ""}`);
  }

  function locate() {
    if (!("geolocation" in navigator)) {
      setGeo({ state: "error", msg: "This browser can't share a location. Type your ZIP instead." });
      return;
    }
    setGeo({ state: "busy", msg: "Finding the ZIP nearest you…" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Turned into the nearest ZIP right here; the coordinates go no further.
        const near = nearestZip({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        if (!near || near.miles > 8) {
          setGeo({ state: "error", msg: "You seem to be outside Greater Boston, the only area we cover so far. Type a ZIP to look there." });
          return;
        }
        setZip(near.zip);
        setError(null);
        setGeo({
          state: "done",
          msg: `Using ${near.zip} (${near.town}), the ZIP nearest you. Your location isn't saved or sent anywhere.`,
        });
      },
      (err) => {
        setGeo({
          state: "error",
          msg: err.code === err.PERMISSION_DENIED ? "Location is turned off for this site. Type your ZIP instead." : "Couldn't get your location. Type your ZIP instead.",
        });
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }

  return (
    <div className="tray" role="region" aria-label="Donating">
      <div className="flex min-w-0 items-center gap-3">
        <h2 className="shrink-0 text-sm font-medium">
          Donating <span className="tnum text-ink-2">({selected.length})</span>
        </h2>
        {selected.length === 0 ? (
          <p className="truncate text-sm text-ink-2">Open a category above and tap what you’re giving.</p>
        ) : (
          <ul role="list" className="tray-chips" aria-label="Picked items">
            <AnimatePresence initial={false}>
              {selected.map((id) => {
                const item = ITEM_BY_ID.get(id)!;
                return (
                  <motion.li
                    key={id}
                    layout={!reduce}
                    initial={reduce ? false : { opacity: 0, scale: 0.6, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                    transition={{ type: "spring", stiffness: 520, damping: 30 }}
                    className="tray-chip"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- tiny decorative icon */}
                    <img src={itemIcon(item)} alt="" width={22} height={22} className="size-[22px]" />
                    <span className="whitespace-nowrap">{item.name}</span>
                    <button
                      type="button"
                      className="tray-chip-x"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => remove(id)}
                    >
                      <X size={14} aria-hidden />
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
        {selected.length > 1 && (
          <button type="button" className="ml-auto hidden shrink-0 text-sm text-ink-2 underline-offset-4 hover:underline sm:block" onClick={clear}>
            Clear
          </button>
        )}
      </div>

      <form action="/find" method="get" onSubmit={submit} noValidate className="tray-form">
        <input type="hidden" name="items" value={selected.join(",")} />
        <label htmlFor={zipId} className="sr-only">
          ZIP code or town
        </label>
        <div className="relative min-w-0 flex-1">
          <input
            id={zipId}
            name="zip"
            className="field h-12 pr-12"
            inputMode="text"
            autoComplete="postal-code"
            placeholder="ZIP code (optional)"
            value={zip}
            onChange={(e) => {
              setZip(e.target.value);
              if (error) setError(null);
            }}
            aria-invalid={!!error && selected.length > 0}
            aria-describedby={[error ? errId : "", geo.msg ? geoId : ""].filter(Boolean).join(" ") || undefined}
          />
          <button
            type="button"
            onClick={locate}
            className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-full text-primary hover:bg-harbor-soft"
            aria-label="Use my location"
            title="Use my location"
            disabled={geo.state === "busy"}
          >
            <LocateFixed size={18} aria-hidden className={geo.state === "busy" ? "animate-pulse" : ""} />
          </button>
        </div>
        <button type="submit" className="btn btn-primary h-12 shrink-0 px-5">
          Find places
          <ArrowRight size={17} aria-hidden className="nudge-e" />
        </button>
      </form>
      {(error || geo.msg) && (
        <div className="text-sm">
          {error && (
            <p id={errId} role="alert" className="text-no">
              {error}
            </p>
          )}
          {geo.msg && (
            <p id={geoId} role="status" className={geo.state === "error" ? "text-warn" : "text-ink-2"}>
              {geo.msg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
