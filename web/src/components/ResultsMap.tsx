"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Point } from "@/lib/places";

export type Pin = { id: string; lat: number; lng: number; label: string; sub: string; approx: boolean };
/** Other locations of a result's organization, drawn small and lit up on hover. */
export type Dot = { id: string; group: string; lat: number; lng: number; label: string };

// OpenFreeMap: free vector tiles, no API key. Swap for Mapbox at launch if needed.
const STYLE = "https://tiles.openfreemap.org/styles/positron";

// Turbopack can't bundle MapLibre's module worker, so serve it from /public
// (copied there by `npm run postinstall`).
maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

export function ResultsMap({
  pins,
  dots = [],
  origin,
  activeId,
  onSelect,
  legend = false,
}: {
  pins: Pin[];
  dots?: Dot[];
  origin: Point | null;
  activeId: string | null;
  onSelect?: (id: string) => void;
  /** Show the map key: what the pins, rings and dots mean. */
  legend?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef(new Map<string, { m: maplibregl.Marker; node: HTMLElement }>());
  const dotMarkers = useRef<{ m: maplibregl.Marker; node: HTMLElement; group: string }[]>([]);
  const [failed, setFailed] = useState(false);
  const refit = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!el.current) return;
    try {
      map.current = new maplibregl.Map({
        container: el.current,
        style: STYLE,
        center: [-71.08, 42.36],
        zoom: 11,
        attributionControl: { compact: true },
      });
    } catch {
      // No WebGL (old device, locked-down browser): the list still works.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFailed(true);
      return;
    }
    // Full screen first, zoom under it. Where the browser can't go full screen
    // (iPhone Safari), MapLibre fills the window instead; the same button exits.
    // Full screen takes the wrapper, so the map key comes along.
    map.current.addControl(new maplibregl.FullscreenControl({ container: wrap.current ?? undefined }), "top-right");
    map.current.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    // The map may start hidden (phone "List" view); resize when it appears.
    const ro = new ResizeObserver(() => {
      map.current?.resize();
      refit.current?.();
    });
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Sync pins.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    markers.current.forEach(({ m: mk }) => mk.remove());
    markers.current.clear();
    dotMarkers.current.forEach(({ m: mk }) => mk.remove());
    dotMarkers.current = [];

    // Small dots first so numbered pins sit on top.
    dots.forEach((d) => {
      const node = document.createElement("span");
      node.title = d.label;
      node.style.cssText =
        "width:9px;height:9px;border-radius:999px;background:var(--color-primary);opacity:.45;box-shadow:0 0 0 1.5px var(--color-surface);transition:opacity 150ms,background-color 150ms,scale 150ms var(--ease-out);";
      const mk = new maplibregl.Marker({ element: node }).setLngLat([d.lng, d.lat]).addTo(m);
      dotMarkers.current.push({ m: mk, node, group: d.group });
    });

    const bounds = new maplibregl.LngLatBounds();
    pins.forEach((p, i) => {
      const node = document.createElement("button");
      node.type = "button";
      node.setAttribute("aria-label", p.label);
      node.className = "pin";
      node.textContent = String(i + 1);
      node.style.cssText = `
        width:28px;height:28px;border-radius:999px;display:grid;place-items:center;
        font:600 12px/1 var(--font-sans);cursor:pointer;
        background:var(--color-primary);color:#fff;
        box-shadow:0 0 0 2px var(--color-surface),0 4px 12px -4px color-mix(in srgb, var(--color-ink) 40%, transparent);
        ${p.approx ? "opacity:.75;outline:2px dashed var(--color-ink-3);outline-offset:2px;" : ""}
        transition:scale 150ms var(--ease-out),background-color 150ms;`;
      node.addEventListener("click", () => onSelect?.(p.id));
      const popup = new maplibregl.Popup({ offset: 18, closeButton: false }).setHTML(
        `<strong style="font-family:var(--font-display)">${escapeHtml(p.label)}</strong><br/><span style="font-size:12px;color:var(--color-ink-2)">${escapeHtml(p.sub)}</span>`,
      );
      const mk = new maplibregl.Marker({ element: node }).setLngLat([p.lng, p.lat]).setPopup(popup).addTo(m);
      markers.current.set(p.id, { m: mk, node });
      bounds.extend([p.lng, p.lat]);
    });

    if (origin) {
      const you = document.createElement("div");
      you.style.cssText =
        "width:14px;height:14px;border-radius:999px;background:var(--color-harbor);box-shadow:0 0 0 4px color-mix(in srgb, var(--color-primary) 25%, transparent),0 0 0 2px #fff inset;";
      const mk = new maplibregl.Marker({ element: you }).setLngLat([origin.lng, origin.lat]).addTo(m);
      markers.current.set("__you", { m: mk, node: you });
      bounds.extend([origin.lng, origin.lat]);
    }

    if (!bounds.isEmpty()) {
      const single = pins.length === 1 && !origin;
      const fit = () => {
        m.resize();
        if (single) m.jumpTo({ center: [pins[0].lng, pins[0].lat], zoom: pins[0].approx ? 12 : 14 });
        // Extra room at the top so no pin starts out under the map key.
        else m.fitBounds(bounds, { padding: { top: legend ? 210 : 60, right: 60, bottom: 60, left: 60 }, maxZoom: 14, duration: 0 });
      };
      refit.current = fit;
      if (m.loaded()) fit();
      else m.once("load", fit);
    }
  }, [pins, dots, origin, onSelect, legend]);

  // Highlight the hovered result.
  useEffect(() => {
    markers.current.forEach(({ node }, id) => {
      if (id === "__you") return;
      const on = id === activeId;
      node.style.background = on ? "var(--color-accent)" : "var(--color-primary)";
      node.style.color = on ? "var(--color-ink)" : "#fff";
      node.style.scale = on ? "1.15" : "1";
      node.style.zIndex = on ? "2" : "1";
    });
    // Brushing: hovering a result lights up every location of that organization.
    dotMarkers.current.forEach(({ node, group }) => {
      const on = group === activeId;
      node.style.opacity = on ? "1" : ".45";
      node.style.background = on ? "var(--color-accent)" : "var(--color-primary)";
      node.style.scale = on ? "1.35" : "1";
    });
  }, [activeId, pins, dots]);

  if (failed) {
    return (
      <div className="grid h-full w-full place-items-center bg-paper-2 p-6 text-center text-sm text-ink-2">
        The map can&rsquo;t load in this browser. Distances and addresses are in the list.
      </div>
    );
  }
  return (
    <div ref={wrap} className="relative h-full w-full">
      <div ref={el} className="h-full w-full" aria-label="Map of results" />
      {legend && (
        <MapKey approx={pins.some((p) => p.approx)} others={dots.length > 0} you={origin != null} />
      )}
    </div>
  );
}

// The map key. Each sample is drawn with the same sizes and colors as the
// markers above, smaller, and a row only shows when that mark is on the map.
const PIN_SAMPLE: React.CSSProperties = {
  width: 20,
  height: 20,
  borderRadius: 999,
  display: "grid",
  placeItems: "center",
  font: "600 10px/1 var(--font-sans)",
  background: "var(--color-primary)",
  color: "#fff",
  boxShadow: "0 0 0 2px var(--color-surface), 0 3px 8px -3px color-mix(in srgb, var(--color-ink) 40%, transparent)",
};

function MapKey({ approx, others, you }: { approx: boolean; others: boolean; you: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="absolute top-3 left-3 z-[2] max-w-[calc(100%-4.5rem)] rounded-xl bg-surface/95 text-xs text-ink-2 shadow-lift ring-1 ring-line backdrop-blur-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-3 py-2 font-medium text-ink"
      >
        Map key
        <ChevronDown size={14} aria-hidden className={`transition-transform duration-150 ${open ? "" : "-rotate-90"}`} />
      </button>
      {open && (
        <ul className="space-y-2 px-3 pt-0.5 pb-3">
          <KeyRow label="A place in the list, by number">
            <span style={PIN_SAMPLE}>1</span>
          </KeyRow>
          {approx && (
            <KeyRow label="Spot is approximate (town or ZIP only)">
              <span style={{ ...PIN_SAMPLE, opacity: 0.75, outline: "2px dashed var(--color-ink-3)", outlineOffset: 2 }}>2</span>
            </KeyRow>
          )}
          {others && (
            <KeyRow label="Same group, another location. Point at a result to light them up">
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 999,
                  background: "var(--color-primary)",
                  opacity: 0.45,
                  boxShadow: "0 0 0 1.5px var(--color-surface)",
                }}
              />
            </KeyRow>
          )}
          {you && (
            <KeyRow label="Where you're searching from">
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 999,
                  background: "var(--color-harbor)",
                  boxShadow: "0 0 0 4px color-mix(in srgb, var(--color-primary) 25%, transparent), 0 0 0 2px #fff inset",
                }}
              />
            </KeyRow>
          )}
        </ul>
      )}
    </div>
  );
}

function KeyRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="flex max-w-60 items-center gap-2.5 leading-snug">
      <span className="grid w-6 shrink-0 place-items-center" aria-hidden>
        {children}
      </span>
      {label}
    </li>
  );
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
