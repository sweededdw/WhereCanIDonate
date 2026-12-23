"use client";

import { useSyncExternalStore } from "react";
import { openStatus, seasonStatus, LOCATION_BY_ID } from "@/lib/search";

// Time-dependent bits render on the client after mount, so the server
// prerender and hydration never disagree about "now".
let current: Date | null = null;

function subscribe(onChange: () => void) {
  const t = setInterval(() => {
    current = new Date();
    onChange();
  }, 60_000);
  return () => clearInterval(t);
}

export function useNow(): Date | null {
  return useSyncExternalStore(
    subscribe,
    () => (current ??= new Date()),
    () => null, // server and hydration: no clock yet
  );
}

export function DaysLeft({ to, fallback = "" }: { to: string; fallback?: string }) {
  const now = useNow();
  if (!now) return <span className="tnum">{fallback}</span>;
  const end = new Date(to + "T23:59:59");
  const days = Math.ceil((end.getTime() - now.getTime()) / 86_400_000);
  if (days < 0) return <span>Ended</span>;
  return <span className="tnum">{days} {days === 1 ? "day" : "days"} left</span>;
}

export function OpenBadge({ id, hideUnknown = false }: { id: string; hideUnknown?: boolean }) {
  const now = useNow();
  const loc = LOCATION_BY_ID.get(id);
  if (!loc) return null;
  if (hideUnknown && !loc.hours.length) return null;
  if (!now) return <span className="inline-block h-5 w-28" />;
  const s = openStatus(loc, now);
  const color = s.state === "open" ? "text-yes" : s.state === "closed" ? "text-ink-2" : "text-ink-3";
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm ${color}`}>
      {s.state === "open" && <span className="h-1.5 w-1.5 rounded-full bg-yes" />}
      {s.label}
    </span>
  );
}

export function SeasonBadge({ id }: { id: string }) {
  const now = useNow();
  const loc = LOCATION_BY_ID.get(id);
  if (!loc?.season) return null;
  if (!now) return <span className="inline-block h-5 w-40" />;
  const s = seasonStatus(loc, now)!;
  return (
    <span className={`text-sm font-medium ${s.active ? "text-ink" : "text-ink-3"}`}>
      {s.active ? "Drive running · " : ""}
      {s.label}
    </span>
  );
}
