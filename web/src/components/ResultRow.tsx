"use client";

import Link from "next/link";
import { ChevronDown, Info } from "lucide-react";
import { ancestors, categoryName } from "@/lib/categories";
import { fmtMiles } from "@/lib/group";
import {
  CONDITION_LABEL, METHOD_LABEL, ORG_TYPE_LABEL,
  type Location, type Result,
} from "@/lib/search";
import { curateRefusals } from "@/lib/refusals";
import { OpenBadge, SeasonBadge } from "./Clock";

const SHOW_TAKES = 5;
const SHOW_REFUSALS = 3;

function whereLine(loc: Location) {
  if (loc.address) return `${loc.address}, ${loc.cities.join(", ")}`;
  if (loc.precision === "region") return `Serves ${loc.cities.join(", ") || "all of Greater Boston"}`;
  if (loc.methods.includes("bin")) return `Bins in ${loc.cities.join(", ")}`;
  return `${loc.cities.join(", ")} · exact address not on file`;
}

export function ResultRow({
  result,
  index,
  matched,
  active,
  onHover,
  others = [],
  query = "",
}: {
  result: Result;
  index?: number;
  matched: string[];
  active: boolean;
  onHover?: (id: string | null) => void;
  others?: Result[];
  query?: string;
}) {
  const { loc, miles, caution } = result;
  const groupId = (loc as { orgId?: string }).orgId ?? loc.orgName;

  // Bold what explains the match: the searched category or a broader one ("clothing" for a coat).
  const why = new Set([...matched, ...matched.flatMap(ancestors)]);
  const takes = [...loc.categories].sort((a, b) => Number(why.has(b)) - Number(why.has(a)));
  // Curated: junk and unrelated entries dropped, condition rules folded into one phrase.
  const refusals = curateRefusals(loc, query, matched);
  const refusalsShown = refusals.items.slice(0, Math.max(SHOW_REFUSALS, Math.min(refusals.highlighted.size, 5)));
  const refusalsHidden = refusals.items.length - refusalsShown.length;
  // With room to spare, say the condition rules too ("anything wet or moldy").
  const conditionNote = refusalsShown.length < SHOW_REFUSALS && refusals.conditions ? refusals.conditions.replace(/^Nothing /, "anything ") : null;
  const verified = loc.verified && loc.lastVerified;

  return (
    <article
      onMouseEnter={() => onHover?.(groupId)}
      onMouseLeave={() => onHover?.(null)}
      className={`group relative rounded-2xl bg-surface p-5 ring-1 transition-[box-shadow] duration-150 sm:p-6 ${
        active ? "shadow-lift ring-line-strong" : "ring-line hover:shadow-lift hover:ring-line-strong"
      }`}
    >
      <div className="flex items-start gap-4">
        {index != null && (
          <span
            className={`tnum mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors ${
              active ? "bg-accent text-ink" : "bg-primary text-white"
            }`}
          >
            {index}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-lg leading-snug font-medium">
                {/* Stretched link: the whole card opens the listing. */}
                <Link href={`/places/${loc.id}`} className="outline-none group-hover:text-harbor after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-harbor">
                  {loc.orgName}
                </Link>
              </h3>
              {loc.name !== loc.orgName && <p className="text-sm text-ink-2">{loc.name}</p>}
            </div>
            {miles != null && <span className="tnum shrink-0 text-sm text-ink-2">{fmtMiles(miles)}</span>}
          </div>
          <p className="mt-1 text-sm text-ink-3">
            {whereLine(loc)} · {ORG_TYPE_LABEL[loc.orgType] ?? loc.orgType}
          </p>

          <dl className="mt-4 space-y-1.5 text-sm">
            <div>
              <dt className="inline font-medium text-yes">Takes </dt>
              <dd className="inline">
                {takes.slice(0, SHOW_TAKES).map((c, i) => (
                  <span key={c}>
                    {i > 0 && ", "}
                    <span className={why.has(c) ? "font-medium text-ink" : "text-ink-2"}>
                      {categoryName(c).toLowerCase()}
                    </span>
                  </span>
                ))}
                {takes.length > SHOW_TAKES && <span className="text-ink-3"> and {takes.length - SHOW_TAKES} more</span>}
              </dd>
            </div>
            {(refusalsShown.length > 0 || conditionNote) && (
              <div>
                <dt className="inline font-medium text-no">Won&rsquo;t take </dt>
                <dd className="inline">
                  {refusalsShown.map((r, i) => (
                    <span key={r}>
                      {i > 0 && ", "}
                      <span className={refusals.highlighted.has(r) ? "font-medium text-ink" : "text-ink-2"}>{r.charAt(0).toLowerCase() + r.slice(1)}</span>
                    </span>
                  ))}
                  {conditionNote && (
                    <span className="text-ink-2">
                      {refusalsShown.length > 0 && ", "}
                      {conditionNote}
                    </span>
                  )}
                  {refusalsHidden > 0 && <span className="text-ink-3"> and {refusalsHidden} more</span>}
                </dd>
              </div>
            )}
          </dl>

          {caution && (
            <p className="mt-3 flex gap-2 rounded-lg bg-accent-soft px-3 py-2 text-sm">
              <Info size={16} className="mt-0.5 shrink-0 text-ink-2" aria-hidden />
              <span>Check first: {caution.replace("Doesn't take", "doesn't take")}. New ones are fine.</span>
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
            <span className="text-ink-2">{loc.methods.map((m) => METHOD_LABEL[m] ?? m).join(" · ")}</span>
            <span className="text-ink-3">
              {CONDITION_LABEL[loc.minCondition]}
              {loc.minCondition === "new" ? " only" : loc.minCondition === "worn" ? " is fine" : " or better"}
            </span>
            {loc.season ? <SeasonBadge id={loc.id} /> : <OpenBadge id={loc.id} hideUnknown />}
            {verified ? (
              <span className="text-ink-3">Checked {new Date(loc.lastVerified + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
            ) : (
              <span className="text-warn">Not verified yet</span>
            )}
          </div>

          {others.length > 0 && (
            <details className="disclose group/more relative z-10 mt-4 border-t border-line pt-3">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-harbor [&::-webkit-details-marker]:hidden">
                <ChevronDown size={16} className="transition-transform duration-200 group-open/more:rotate-180" aria-hidden />
                {others.length} more {others.length === 1 ? "location" : "locations"}
                {others[0].miles != null && <span className="font-normal text-ink-3">· next nearest {fmtMiles(others[0].miles)}</span>}
              </summary>
              <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
                {others.slice(0, 10).map((o) => (
                  <li key={o.loc.id}>
                    <Link href={`/places/${o.loc.id}`} className="flex items-baseline justify-between gap-3 rounded-md py-1.5 text-sm hover:text-harbor">
                      <span className="truncate">{o.loc.address ?? o.loc.name}{o.loc.cities[0] ? `, ${o.loc.cities[0]}` : ""}</span>
                      {o.miles != null && <span className="tnum shrink-0 text-ink-3">{fmtMiles(o.miles)}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
              {others.length > 10 && <p className="mt-1 text-sm text-ink-3">and {others.length - 10} farther away</p>}
            </details>
          )}
        </div>
      </div>
    </article>
  );
}
