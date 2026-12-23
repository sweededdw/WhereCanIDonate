"use client";

import { useNow } from "@/components/Clock";

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/**
 * How far through a drive we are. The filled part is time gone; the label
 * says what's left. Before the clock is known (server render) it shows an
 * empty track of the same height, so nothing jumps.
 */
export function DriveProgress({ from, to }: { from: string; to: string }) {
  const now = useNow();
  const start = new Date(from + "T00:00:00").getTime();
  const end = new Date(to + "T23:59:59").getTime();
  const pct = now ? Math.min(100, Math.max(0, ((now.getTime() - start) / (end - start)) * 100)) : 0;
  const ending = now != null && end - now.getTime() < 14 * 86_400_000;
  return (
    <div
      role="progressbar"
      aria-label="Time gone in this drive"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={now ? Math.round(pct) : undefined}
      className="h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.07]"
    >
      <div
        className={`h-full rounded-full transition-[width] duration-700 ease-out ${ending ? "bg-accent" : "bg-primary"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/**
 * Twelve small cells, one per month, filled for the months a drive usually
 * runs. `months` are 0-based and may wrap the year ([9, 10, 11, 0]).
 * The current month gets a ring once the clock is known.
 */
export function MonthStrip({ months, label }: { months: number[]; label: string }) {
  const now = useNow();
  const current = now?.getMonth();
  const on = new Set(months);
  return (
    <span className="inline-flex flex-col items-end gap-1" role="img" aria-label={`${label}: ${months.map((m) => MONTH_NAMES[m]).join(", ")}`}>
      <span className="flex gap-[3px]" aria-hidden>
        {MONTHS.map((m, i) => (
          <span
            key={i}
            className={`h-4 w-2.5 rounded-[3px] ${on.has(i) ? "bg-primary" : "bg-ink/[0.08]"} ${
              i === current ? "outline-2 outline-offset-1 outline-accent" : ""
            }`}
          />
        ))}
      </span>
      <span className="flex gap-[3px] text-[9px] leading-none text-ink-3" aria-hidden>
        {MONTHS.map((m, i) => (
          <span key={i} className="w-2.5 text-center">
            {m}
          </span>
        ))}
      </span>
    </span>
  );
}
