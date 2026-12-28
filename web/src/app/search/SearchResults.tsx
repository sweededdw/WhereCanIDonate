"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { ArrowRight, List, MapPinned, Map as MapIcon, SlidersHorizontal } from "lucide-react";
import { SearchForm } from "@/components/SearchForm";
import { GhostResults, ThinkingOverlay } from "@/components/ThinkingState";
import { useNow } from "@/components/Clock";
import { ResultRow } from "@/components/ResultRow";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Switch } from "@/components/ui/Switch";
import { categoryName } from "@/lib/categories";
import { TAXONOMY, isComingLater } from "@/data/taxonomy";
import { fmtMiles, groupByOrg } from "@/lib/group";
import { lookupZip, splitPlace, type Point } from "@/lib/places";
import { CONDITIONS, METHODS, search, unknownWords, type Condition, type Method } from "@/lib/search";
import type { Dot, Pin } from "@/components/ResultsMap";
import { DisposalCard, DisposalLink } from "@/components/NobodyTakesIt";
import { disposalGuideFor } from "@/data/disposal";
import { ITEMS } from "@/data/items";
import { suggestSpelling } from "@/lib/typos";
import { iconsForQuery, placeName, saveRecent, whatLabel } from "@/lib/recent";

const ResultsMap = dynamic(() => import("@/components/ResultsMap").then((m) => m.ResultsMap), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-paper-2" />,
});

const PAGE = 10;
/** How long the results page waits for the AI reading before showing plain results. */
const READ_TIMEOUT_MS = 10_000;
/** How long "Did you mean" stays up before the results: long enough to read. */
const MEANT_MS = 1_600;
type CondValue = Condition | "any";
const CONDITION_OPTIONS = [
  { value: "any" as CondValue, label: "Any" },
  ...CONDITIONS.map((c) => ({ value: c.value as CondValue, label: c.label, hint: c.hint })),
];

export function SearchResults() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const now = useNow();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "map">("list");
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Paging resets whenever the search itself changes.
  const searchKey = sp.toString();
  const [paging, setPaging] = useState({ key: searchKey, shown: PAGE });
  const shown = paging.key === searchKey ? paging.shown : PAGE;

  // "Car in Brookline" is a car, near Brookline. The ZIP box wins if both are filled in.
  const typed = sp.get("q") ?? "";
  const inText = useMemo(() => splitPlace(typed), [typed]);
  const q = inText.q;
  const zipParam = sp.get("zip") ?? (sp.get("lat") ? null : inText.zip);
  const zipInfo = lookupZip(zipParam);
  const lat = Number(sp.get("lat"));
  const lng = Number(sp.get("lng"));
  // Keyed on a string so the point keeps its identity between renders.
  const originKey = zipInfo ? `${zipInfo.lat},${zipInfo.lng}` : lat && lng ? `${lat},${lng}` : "";
  const origin: Point | null = useMemo(() => {
    if (!originKey) return null;
    const [a, b] = originKey.split(",").map(Number);
    return { lat: a, lng: b };
  }, [originKey]);
  const condParam = sp.get("cond");
  const condition = CONDITIONS.find((c) => c.value === condParam)?.value ?? null;
  const methodParam = sp.get("method") ?? "";
  const methods = useMemo(() => methodParam.split(",").filter((m): m is Method => METHODS.some((x) => x.value === m)), [methodParam]);
  const openNow = sp.get("open") === "1";

  const result = useMemo(
    () => search({ q, origin, condition, methods, openNow, now }),
    [q, origin, condition, methods, openNow, now],
  );
  // The AI reading (src/lib/understand.ts): when the search has words the
  // keyword list can't place ("StandWithUs merch", "my old dorm room"), ask
  // Claude what they mean in our categories and search again. `asked` keeps
  // the visitor's own words and stops a second reading.
  const asked = sp.get("asked");
  const zipCode = zipInfo?.zip ?? "";
  const [readDone, setReadDone] = useState<string | null>(null);
  // A typo the AI fixed, shown for a moment before moving on. `typed` ties it to its search.
  const [fix, setFix] = useState<{ typed: string; meant: string } | null>(null);
  const needsReading = !!q && !asked && readDone !== q && (!result.understood || unknownWords(q).length > 0);
  // Once the AI answers with a better query, the page moves to it inside a
  // transition, and it keeps thinking until the new results are ready: there
  // is no render in between that shows the old query's empty page.
  const [navigating, startNavigation] = useTransition();
  const reading = needsReading || navigating;
  useEffect(() => {
    if (!needsReading) return;
    let stale = false;
    let flash: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    // Thinking never hangs: past this, the visitor gets the ordinary results.
    const timer = setTimeout(() => controller.abort(), READ_TIMEOUT_MS);
    fetch("/api/understand", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: q }),
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((d: { q?: string; meant?: string | null; unmatched?: string[] } | null) => {
        clearTimeout(timer);
        // A newer search started while this one was out: ignore the answer.
        if (stale) return;
        if (!d?.q || d.q === q) return setReadDone(q);
        const next = new URLSearchParams(searchKey);
        next.set("q", d.q);
        next.set("asked", q);
        // The place was in the words the AI just replaced, so keep it here.
        if (zipCode) next.set("zip", zipCode);
        const missed = (d.unmatched ?? []).map((m) => m.replace(/\|/g, " ").trim()).filter(Boolean);
        if (missed.length) next.set("missed", missed.join("|"));
        if (d.meant) next.set("meant", d.meant);
        const show = () => {
          setReadDone(q);
          startNavigation(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
        };
        if (!d.meant) return show();
        setFix({ typed: q, meant: d.meant });
        flash = setTimeout(show, MEANT_MS);
      });
    return () => {
      stale = true;
      clearTimeout(timer);
      clearTimeout(flash);
      controller.abort();
    };
  }, [needsReading, q, zipCode, searchKey, router, pathname]);
  // Remember this search for the home page's personal folders ("Books, Brighton").
  const zipTown = zipInfo?.town ?? "";
  useEffect(() => {
    // Not while the AI is reading: a typo shouldn't become a folder.
    if (reading) return;
    const parts = q.split(",").map((p) => p.trim()).filter(Boolean);
    if (!parts.length) return;
    const params = new URLSearchParams({ q: parts.join(", ") });
    if (zipCode) params.set("zip", zipCode);
    saveRecent({
      what: whatLabel(parts),
      place: zipTown ? placeName(zipTown) : originKey ? "your area" : "Greater Boston",
      href: `/search?${params.toString()}`,
      icons: iconsForQuery(q, ITEMS),
    });
  }, [reading, q, zipCode, zipTown, originKey]);
  const hrefWith = (change: Record<string, string>) => {
    const next = new URLSearchParams(searchKey);
    next.delete("meant");
    next.delete("missed");
    if (zipCode) next.set("zip", zipCode);
    for (const [k, v] of Object.entries(change)) next.set(k, v);
    return `${pathname}?${next.toString()}`;
  };
  const exactWordsHref = asked ? hrefWith({ q: asked }) : "";
  const meant = sp.get("meant");
  // Things they named that no listed place takes, so a couch's results don't
  // pass for an answer about the piano too.
  const missed = [...new Set([...(sp.get("missed")?.split("|") ?? []), ...(result.understood ? result.missed : [])])]
    .filter(Boolean)
    .slice(0, 5);
  // Searching their exact words, or the AI couldn't be reached: offer our own
  // guess at a typo as a question, and change nothing until they say yes.
  const guess = reading || (asked && asked !== q) ? null : suggestSpelling(q);

  const nearbyGroups = useMemo(() => groupByOrg(result.nearby), [result.nearby]);
  const regionalGroups = useMemo(() => groupByOrg(result.regional), [result.regional]);
  // Groups that collect exactly this (a hockey charity for "hockey") often have
  // no single address, so they would sit below every nearby thrift store. When
  // nothing nearby is an exact fit, lift them above the nearby list.
  const specialists = useMemo(
    () => (nearbyGroups.some((g) => g.primary.exact) ? [] : regionalGroups.filter((g) => g.primary.exact)),
    [nearbyGroups, regionalGroups],
  );
  const restRegional = useMemo(
    () => regionalGroups.filter((g) => !specialists.includes(g)),
    [regionalGroups, specialists],
  );
  const visible = nearbyGroups.slice(0, shown);

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(sp.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [sp, router, pathname],
  );

  const pins: Pin[] = useMemo(
    () =>
      visible.map(({ key, primary: { loc } }) => ({
        id: key,
        lat: loc.lat,
        lng: loc.lng,
        label: loc.orgName,
        sub: loc.address ?? (loc.precision === "town" ? `${loc.cities.join(", ")} (approximate)` : ""),
        approx: loc.precision !== "address",
      })),
    [visible],
  );
  const dots: Dot[] = useMemo(
    () =>
      visible.flatMap(({ key, others }) =>
        others.map(({ loc }) => ({ id: loc.id, group: key, lat: loc.lat, lng: loc.lng, label: `${loc.orgName}: ${loc.address ?? loc.name}` })),
      ),
    [visible],
  );
  const onSelect = useCallback((id: string) => {
    setActiveId(id);
    setView("list");
    requestAnimationFrame(() => document.getElementById(`r-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }, []);

  const totalPoints = result.nearby.length + result.regional.length;
  const totalOrgs = nearbyGroups.length + regionalGroups.length;
  const what = result.understood ? result.direct.map(categoryName).join(" or ").toLowerCase() : null;
  const townName = zipInfo?.town.replace(/\s*\(.*\)$/, "");
  const where = townName ? `near ${townName}` : origin ? "near you" : "in the Boston metro";
  const nearest = result.nearby[0]?.miles;
  // Listings outside the inner suburbs are still thin. Say so instead of
  // letting "nearest 9 mi" read as a mistake.
  const sparse = origin != null && nearest != null && nearest > 4;
  const activeFilters = methods.length + (openNow ? 1 : 0);
  const disposal = result.hasQuery ? disposalGuideFor(q, result.direct, condition ?? result.condition) : null;
  // Nothing to filter or map when we did not recognize the item.
  const notUnderstood = result.hasQuery && !result.understood;

  // While the AI reads, the page behind is the shape of results under a blur
  // and the thinking panel is the one thing in focus. Once the new results are
  // ready the panel lifts away over them (it is rendered in the same place in
  // both branches, so it stays mounted for that). Skip keeps the visitor's own
  // words: it ends the reading, which drops the AI's answer.
  const thinkingText = reading ? q : (asked ?? q);
  const thinking = (
    <ThinkingOverlay
      open={reading}
      text={thinkingText}
      unknown={unknownWords(thinkingText)}
      meant={fix?.typed === thinkingText ? fix.meant : null}
      where={townName ? `near ${townName}` : origin ? "near you" : "around Boston"}
      onSkip={() => setReadDone(q)}
    />
  );

  if (reading) {
    return (
      <>
        <div className="mx-auto max-w-6xl px-5 pt-8">
          <SearchForm initialQ={q} initialZip={zipInfo?.zip ?? ""} size="sm" showSuggestions={false} />
          <GhostResults />
        </div>
        {thinking}
      </>
    );
  }

  return (
    <>
    <div className="mx-auto max-w-6xl px-5 pt-8">
      {/* Keyed on the search, so the box always says what the results below are for: after Back, or a fixed typo. */}
      <SearchForm key={`${meant ?? asked ?? q}|${zipCode}`} initialQ={meant ?? asked ?? q} initialZip={zipInfo?.zip ?? ""} size="sm" showSuggestions={false} />

      {/* Headline: organizations, then the drop-off points behind them */}
      <div className="mt-8">
        {result.hasQuery && !result.understood ? (
          <h1 className="page-title text-[clamp(2rem,1.5rem+2vw,3rem)]">We don&rsquo;t have anywhere for &ldquo;{q}&rdquo; yet</h1>
        ) : totalOrgs === 0 && what ? (
          <h1 className="page-title text-[clamp(2rem,1.5rem+2vw,3rem)]">No places for {what} {where} yet</h1>
        ) : (
          <h1 className="page-title text-[clamp(2rem,1.5rem+2vw,3rem)]">
            <span className="tnum">{totalOrgs}</span> {totalOrgs === 1 ? "organization takes" : "organizations take"}{" "}
            {what ?? "donations"} {where}
          </h1>
        )}
        <p className="tnum mt-2 text-ink-2">
          {zipInfo && <>{zipInfo.town} {zipInfo.zip}</>}
          {zipInfo && (totalPoints > totalOrgs || nearest != null) && " · "}
          {totalPoints > totalOrgs && <>{totalPoints} drop-off points</>}
          {nearest != null && <>{totalPoints > totalOrgs ? ", nearest" : "Nearest"} {fmtMiles(nearest)}</>}
        </p>
      </div>

      {guess && (
        <p className="mt-4 text-ink-2">
          Did you mean{" "}
          <Link href={hrefWith({ q: guess, asked: q, meant: guess })} className="font-medium text-harbor underline underline-offset-4">
            {guess}
          </Link>
          ?
        </p>
      )}

      {asked && asked !== q && meant && (
        <p className="mt-4 text-sm text-ink-2">
          Showing places for <span className="font-medium text-ink">{meant}</span>.{" "}
          <Link href={exactWordsHref} className="link-quiet underline">
            Search &ldquo;{asked}&rdquo; instead
          </Link>
        </p>
      )}

      {asked && asked !== q && !meant && (
        <p className="mt-4 text-sm text-ink-2">
          We read &ldquo;{asked}&rdquo; as <span className="font-medium text-ink">{q}</span>.{" "}
          <Link href={exactWordsHref} className="link-quiet underline">
            Search your exact words instead
          </Link>
        </p>
      )}

      {missed.length > 0 && (
        <p className="mt-4 text-sm text-ink-2" role="status">
          We don&rsquo;t have anywhere for{" "}
          <span className="font-medium text-ink">{missed.map((m) => `\u201c${m}\u201d`).join(" or ")}</span> yet, so these results leave it out.
        </p>
      )}

      {sparse && (
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-surface px-4 py-3 ring-1 ring-line">
          <span className="icon-chip shrink-0">
            <MapPinned size={18} aria-hidden />
          </span>
          <p className="min-w-0 flex-1 text-sm text-ink-2">
            <span className="font-medium text-ink">We&rsquo;re still adding places {townName ? `in ${townName}` : "near you"}.</span>{" "}
            The closest we have listed is {fmtMiles(nearest!)} away.
          </p>
          <Link href="/suggest" className="btn btn-soft h-9 px-4 text-sm">
            Suggest a place
            <ArrowRight size={15} aria-hidden className="nudge-e" />
          </Link>
        </div>
      )}

      {/* Filters */}
      <div className={`mt-6 border-y border-line py-4 ${notUnderstood ? "hidden" : ""}`}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden text-sm font-medium text-ink-2 sm:inline">Condition</span>
            <SegmentedControl
              label="Condition of your item"
              size="sm"
              options={CONDITION_OPTIONS}
              value={(condition ?? "any") as CondValue}
              onChange={(v) => setParam("cond", v === "any" ? null : v)}
            />
          </div>
          <Switch checked={openNow} onChange={(v) => setParam("open", v ? "1" : null)} label="Open now" />
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className="btn btn-quiet ml-auto px-3 py-1.5 text-sm lg:hidden"
          >
            <SlidersHorizontal size={15} aria-hidden className="nudge-spin" />
            How to give
            {methods.length > 0 && <span className="tnum grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-xs text-paper">{methods.length}</span>}
          </button>
        </div>
        {!condition && result.condition && (
          <p className="mt-2 text-sm text-ink-3">
            Showing places that take {CONDITIONS.find((c) => c.value === result.condition)?.label.toLowerCase()} items, based on your search.
          </p>
        )}
        <div className={`${filtersOpen ? "flex" : "hidden"} mt-4 flex-col gap-2 lg:flex lg:flex-row lg:items-center`}>
          <span className="w-28 shrink-0 text-sm font-medium text-ink-2">How to give</span>
          <div className="flex flex-wrap items-center gap-2">
            {METHODS.map((m) => {
              const on = methods.includes(m.value);
              return (
                <button
                  key={m.value}
                  className="chip"
                  aria-pressed={on}
                  onClick={() => setParam("method", (on ? methods.filter((x) => x !== m.value) : [...methods, m.value]).join(",") || null)}
                >
                  {m.label}
                </button>
              );
            })}
            {activeFilters > 0 && (
              <button
                className="px-2 text-sm text-harbor underline decoration-line-strong"
                onClick={() => {
                  const next = new URLSearchParams(sp.toString());
                  next.delete("method");
                  next.delete("open");
                  router.replace(`${pathname}?${next.toString()}`, { scroll: false });
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Phones: list or map, not both stacked */}
      {totalOrgs > 0 && (
        <div className="sticky top-2 z-20 mt-5 flex justify-center lg:hidden">
          <SegmentedControl
            label="Show results as"
            options={[
              { value: "list", label: "List", icon: <List size={15} aria-hidden /> },
              { value: "map", label: "Map", icon: <MapIcon size={15} aria-hidden /> },
            ]}
            value={view}
            onChange={setView}
            className="shadow-lift"
          />
        </div>
      )}

      <div className={`mt-6 grid gap-10 lg:mt-8 ${totalOrgs > 0 ? "lg:grid-cols-[1fr_420px]" : ""}`}>
        <div className={view === "map" ? "hidden lg:block" : ""}>
          {totalOrgs === 0 ? (
            <div className="max-w-3xl space-y-6">
              <EmptyState q={q} ruledOut={result.ruledOut} skipped={result.skippedForCondition} filtered={activeFilters > 0} />
              {disposal && <DisposalCard guide={disposal} />}
            </div>
          ) : (
            <>
              {specialists.length > 0 && (
                <section className="mb-12">
                  <h2 className="text-xl font-medium">Groups that collect exactly this</h2>
                  <p className="mt-1 text-sm text-ink-2">They serve the whole area by mail, pickup or drop-off events, so they aren&rsquo;t on the map.</p>
                  <ul className="mt-5 space-y-4">
                    {specialists.map((g) => (
                      <li key={g.key} id={`r-${g.key}`}>
                        <ResultRow result={g.primary} others={g.others} matched={result.direct} query={q} active={false} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {specialists.length > 0 && visible.length > 0 && (
                <h2 className="mb-5 text-xl font-medium">Near you</h2>
              )}
              <ol className="space-y-4">
                {visible.map((g, i) => (
                  <li key={g.key} id={`r-${g.key}`} className="rise scroll-mt-20" style={{ animationDelay: `${Math.min(i % PAGE, 8) * 30}ms` }}>
                    <ResultRow
                      result={g.primary}
                      others={g.others}
                      index={i + 1}
                      matched={result.direct}
                      query={q}
                      active={activeId === g.key}
                      onHover={setActiveId}
                    />
                  </li>
                ))}
              </ol>

              {nearbyGroups.length > shown && (
                <div className="mt-6 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-quiet px-5 py-2.5"
                    onClick={() => setPaging({ key: searchKey, shown: shown + PAGE })}
                  >
                    Show {Math.min(PAGE, nearbyGroups.length - shown)} more
                  </button>
                  <p className="tnum text-sm text-ink-3">
                    Showing {shown} of {nearbyGroups.length} nearby organizations
                  </p>
                </div>
              )}

              {restRegional.length > 0 && (
                <section className="mt-12">
                  <h2 className="text-xl font-medium">Also serve the whole area</h2>
                  <p className="mt-1 text-sm text-ink-2">Pickup services, drives and statewide programs with no single address to map.</p>
                  <ul className="mt-5 space-y-4">
                    {restRegional.map((g) => (
                      <li key={g.key} id={`r-${g.key}`}>
                        <ResultRow result={g.primary} others={g.others} matched={result.direct} query={q} active={false} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {(result.ruledOut.length > 0 || result.skippedForCondition > 0) && (
                <RuledOut ruledOut={result.ruledOut} skipped={result.skippedForCondition} />
              )}
              {disposal && <DisposalLink guide={disposal} />}
            </>
          )}
        </div>

        <div className={totalOrgs === 0 ? "hidden" : view === "list" ? "hidden lg:block" : ""}>
          <div className="h-[70dvh] overflow-hidden rounded-2xl ring-1 ring-line lg:sticky lg:top-24 lg:h-[calc(100dvh-7.5rem)]">
            <ResultsMap pins={pins} dots={dots} origin={origin} activeId={activeId} onSelect={onSelect} legend />
          </div>
        </div>
      </div>
    </div>
    {thinking}
    </>
  );
}

type Out = { loc: { id: string; orgName: string }; reason: string };

function RuledOut({ ruledOut, skipped }: { ruledOut: Out[]; skipped: number }) {
  // One line per organization, not per bin.
  const byOrg = [...new Map(ruledOut.map((r) => [r.loc.orgName, r])).values()];
  return (
    <details className="disclose mt-12 rounded-2xl bg-paper-2/70 px-5 py-4">
      <summary className="cursor-pointer text-sm font-medium">Why some places aren&rsquo;t listed</summary>
      <ul className="mt-3 space-y-2 text-sm text-ink-2">
        {byOrg.map((r) => (
          <li key={r.loc.id}>
            <Link href={`/places/${r.loc.id}`} className="font-medium text-ink underline decoration-line-strong">
              {r.loc.orgName}
            </Link>{" "}
            · {r.reason}
          </li>
        ))}
        {skipped > 0 && (
          <li>
            <span className="tnum">{skipped}</span> more {skipped === 1 ? "location needs" : "locations need"} items in better condition.
          </li>
        )}
      </ul>
    </details>
  );
}

function EmptyState({ q, ruledOut, skipped, filtered }: { q: string; ruledOut: Out[]; skipped: number; filtered: boolean }) {
  const byOrg = [...new Map(ruledOut.map((r) => [r.loc.orgName, r])).values()];
  return (
    <div className="max-w-3xl rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
      {byOrg.length > 0 && (
        <>
          <p className="font-medium">Places that say no to this</p>
          <ul className="mt-2 space-y-1 text-ink-2">
            {byOrg.map((r) => (
              <li key={r.loc.id}>
                {r.loc.orgName}: {r.reason.toLowerCase()}
              </li>
            ))}
          </ul>
        </>
      )}
      {skipped > 0 && (
        <p className="mt-4 text-ink-2">
          <span className="tnum">{skipped}</span> places take this kind of item but need it in better shape. Try a different condition.
        </p>
      )}
      {filtered && <p className="mt-4 text-ink-2">Your filters may be hiding places. Most listings don&rsquo;t have confirmed hours yet, so &ldquo;Open now&rdquo; hides them.</p>}
      <p className={`${byOrg.length || skipped || filtered ? "mt-6" : ""} text-ink-2`}>
        Know somewhere that takes {q ? <>&ldquo;{q}&rdquo;</> : "this"}? Tell us and we&rsquo;ll check it and add it.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href={`/suggest?item=${encodeURIComponent(q)}`} className="btn btn-primary px-5 py-2.5">
          Suggest a place
        </Link>
        <a
          href={`https://search.earth911.com/?what=${encodeURIComponent(q)}&where=02108`}
          target="_blank"
          rel="noreferrer"
          className="btn btn-quiet px-5 py-2.5"
        >
          Find recycling on Earth911
        </a>
      </div>
      <div className="mt-8 border-t border-line pt-6">
        <p className="text-sm font-medium text-ink-2">Or browse what we cover</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {TAXONOMY.filter((c) => c.kind === "goods" && !isComingLater(c)).map((c) => (
            <Link key={c.slug} href={`/categories/${c.slug}`} className="btn btn-soft h-9 px-3.5 text-sm">
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
