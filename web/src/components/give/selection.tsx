"use client";

// One selection shared by the item pile, the button grid and the Donating
// tray. It mirrors itself into the URL (?items=t-shirt,soccer-ball&zip=02467)
// so a pick can be shared or bookmarked, without adding history entries.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ITEM_BY_ID, parseItemIds } from "@/data/items";

type Selection = {
  selected: string[];
  isSelected: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  zip: string;
  setZip: (zip: string) => void;
  /** Last change, for the screen-reader announcement. */
  announcement: string;
};

const Ctx = createContext<Selection | null>(null);

export function useSelection() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSelection must be used inside <SelectionProvider>");
  return s;
}

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [zip, setZip] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const loaded = useRef(false);

  // Read a shared link once, after hydration (the server renders the empty pick).
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const ids = parseItemIds(sp.getAll("items"));
    const z = sp.get("zip") ?? "";
    /* eslint-disable react-hooks/set-state-in-effect -- one-time read of the URL after hydration */
    if (ids.length) setSelected(ids);
    if (z) setZip(z);
    /* eslint-enable react-hooks/set-state-in-effect */
    loaded.current = true;
  }, []);

  // Keep the URL in step.
  useEffect(() => {
    if (!loaded.current) return;
    const url = new URL(window.location.href);
    if (selected.length) url.searchParams.set("items", selected.join(","));
    else url.searchParams.delete("items");
    const z = zip.trim();
    if (/^\d{5}$/.test(z)) url.searchParams.set("zip", z);
    else url.searchParams.delete("zip");
    const next = url.pathname + (url.searchParams.size ? `?${url.searchParams.toString().replace(/%2C/g, ",")}` : "") + url.hash;
    if (next !== window.location.pathname + window.location.search + window.location.hash) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [selected, zip]);

  const toggle = useCallback((id: string) => {
    const item = ITEM_BY_ID.get(id);
    if (!item) return;
    setSelected((prev) => {
      const on = prev.includes(id);
      const next = on ? prev.filter((x) => x !== id) : [...prev, id];
      setAnnouncement(`${item.name} ${on ? "removed from" : "added to"} Donating. ${next.length} ${next.length === 1 ? "item" : "items"} picked.`);
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setSelected((prev) => {
      if (!prev.includes(id)) return prev;
      const next = prev.filter((x) => x !== id);
      setAnnouncement(`${ITEM_BY_ID.get(id)?.name ?? id} removed. ${next.length} ${next.length === 1 ? "item" : "items"} picked.`);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setSelected([]);
    setAnnouncement("Donating list cleared.");
  }, []);

  const value = useMemo<Selection>(
    () => ({ selected, isSelected: (id) => selected.includes(id), toggle, remove, clear, zip, setZip, announcement }),
    [selected, toggle, remove, clear, zip, announcement],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </Ctx.Provider>
  );
}
