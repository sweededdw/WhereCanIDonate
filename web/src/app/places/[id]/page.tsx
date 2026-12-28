import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BadgeCheck, Check, CircleHelp, Clock, ExternalLink, HandHeart, Info, Phone, Mail, Navigation, Receipt, ShieldCheck, X } from "lucide-react";
import { OpenBadge, SeasonBadge } from "@/components/Clock";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { OrgDetails } from "@/components/OrgDetails";
import { fmtMiles } from "@/lib/group";
import { milesBetween } from "@/lib/places";
import { PlaceMap, ReportProblem } from "@/components/PlaceClient";
import { categoryName } from "@/lib/categories";
import { curateRefusals } from "@/lib/refusals";
import {
  CONDITION_LABEL, DAYS_LONG, LOCATIONS, LOCATION_BY_ID, ORG_TYPE_LABEL, fmtDate, fmtTime,
  type Method,
} from "@/lib/search";

export function generateStaticParams() {
  return LOCATIONS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/places/[id]">): Promise<Metadata> {
  const loc = LOCATION_BY_ID.get((await params).id);
  if (!loc) return {};
  return {
    title: `${loc.orgName} — what they take`,
    description: `What ${loc.orgName} accepts and refuses, how to drop off, and hours.`,
  };
}

const METHOD_HELP: Record<Method, { label: string; help: string }> = {
  drop_off: { label: "Drop-off", help: "Bring items during open hours." },
  bin: { label: "Donation bin", help: "Leave bagged items in the bin any time." },
  appointment: { label: "By appointment", help: "Call or email to set a time first." },
  free_pickup: { label: "Free pickup", help: "They come to you. Usually for larger donations." },
  paid_pickup: { label: "Paid pickup", help: "They collect for a fee." },
  mail: { label: "Mail-in", help: "Ship items to them." },
  drive: { label: "Drives", help: "Collected at drives they run around the region." },
  fridge: { label: "Community fridge", help: "Open 24/7. Label food with the date." },
};

export default function PlacePage({ params }: PageProps<"/places/[id]">) {
  // URL data is read inside Suspense so every link to /places/* shares one prefetched shell.
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-5 pt-8"><div className="mt-16 h-12 w-96 max-w-full rounded-lg bg-paper-2" /></div>}>
      <PlaceBody params={params} />
    </Suspense>
  );
}

async function PlaceBody({ params }: { params: Promise<{ id: string }> }) {
  const loc = LOCATION_BY_ID.get((await params).id);
  if (!loc) notFound();

  const addressLine = loc.address ? `${loc.address}, ${loc.cities.join(", ")}, MA` : null;
  const directions = addressLine
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addressLine)}`
    : null;

  const website = (loc as { website?: string | null }).website ?? null;
  const orgId = (loc as { orgId?: string }).orgId;
  const siblings = orgId
    ? LOCATIONS.filter((l) => (l as { orgId?: string }).orgId === orgId && l.id !== loc.id)
        .map((l) => ({ l, miles: milesBetween(loc, l) }))
        .sort((a, b) => a.miles - b.miles)
        // Some orgs list two entries at one address (e.g. store + bin); show it once.
        .filter((x, i, all) => !x.l.address || all.findIndex((y) => y.l.address === x.l.address) === i)
    : [];
  const firstCategory = loc.categories[0];
  // Only what a donor might bring by mistake; see src/lib/refusals.ts.
  const refusals = curateRefusals(loc);
  // Phone fields are free text ("888-828-4483 (donation questions); 617-..."):
  // dial the first number, show the rest as a note.
  const phoneMatch = loc.phone?.match(/\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/);
  const phoneNumber = phoneMatch?.[0] ?? null;
  const phoneExtra = loc.phone && phoneNumber && loc.phone.trim() !== phoneNumber ? loc.phone : null;

  const condition =
    loc.minCondition === "new"
      ? { value: "New only", detail: "Unopened, or with tags on." }
      : loc.minCondition === "like_new"
        ? { value: "Like new", detail: "No stains, tears or visible wear." }
        : loc.minCondition === "worn"
          ? { value: "Anything goes", detail: "Even torn or stained. Must be dry and clean." }
          : { value: `${CONDITION_LABEL[loc.minCondition]} is fine`, detail: "As long as it’s clean and works." };
  const cost = loc.feeNote
    ? /^free\b/i.test(loc.feeNote.trim())
      ? { value: "Free", detail: loc.feeNote.trim().length > 5 ? loc.feeNote : undefined }
      : { value: "Fees may apply", detail: loc.feeNote }
    : loc.methods.includes("paid_pickup")
      ? { value: "Pickup has a fee", detail: "Dropping off yourself is free." }
      : { value: "Free", detail: undefined };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: loc.name,
    ...(addressLine && { address: addressLine }),
    geo: { "@type": "GeoCoordinates", latitude: loc.lat, longitude: loc.lng },
    ...(loc.phone && { telephone: loc.phone }),
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs
        items={[
          firstCategory
            ? { label: `Donate ${categoryName(firstCategory).toLowerCase()}`, href: `/search?q=${encodeURIComponent(categoryName(firstCategory).toLowerCase())}` }
            : { label: "Find a place", href: "/search" },
          { label: loc.orgName },
        ]}
      />

      <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          <h1 className="mt-6 page-title">{loc.orgName}</h1>
          <p className="mt-3 text-lg text-ink-2">
            {addressLine ??
              (loc.precision === "region"
                ? `Serves ${loc.cities.join(", ") || "all of Greater Boston"}`
                : `${loc.cities.join(", ")}. Exact address not on file yet.`)}
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-2">
            {loc.name !== loc.orgName && <span>{loc.name}</span>}
            <span className="rounded-full bg-paper-2 px-2.5 py-0.5 ring-1 ring-line">{ORG_TYPE_LABEL[loc.orgType] ?? loc.orgType}</span>
            {loc.season ? <SeasonBadge id={loc.id} /> : <OpenBadge id={loc.id} hideUnknown={!!loc.hoursNote} />}
          </p>

          {loc.orgType === "for_profit" && (
            <p className="mt-6 max-w-xl rounded-xl bg-accent-soft px-4 py-3 text-sm">
              This is a for-profit business, not a charity. Check its own site for how donated items are used.
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            {directions && (
              <a href={directions} target="_blank" rel="noreferrer" className="btn btn-accent px-5 py-2.5">
                <Navigation size={16} aria-hidden className="nudge-ne" />
                Get directions
              </a>
            )}
            {phoneNumber && (
              <a href={`tel:${phoneNumber.replace(/[^\d]/g, "")}`} className="btn btn-quiet tnum px-5 py-2.5">
                <Phone size={16} aria-hidden className="nudge-ring" />
                {phoneNumber}
              </a>
            )}
            {loc.email && (
              <a href={`mailto:${loc.email}`} className="btn btn-quiet px-5 py-2.5">
                <Mail size={16} aria-hidden className="nudge-pop" />
                Email
              </a>
            )}
            {website && (
              <a href={website} target="_blank" rel="noreferrer" className="btn btn-quiet px-5 py-2.5">
                <ExternalLink size={16} aria-hidden className="nudge-ne" />
                Their website
              </a>
            )}
          </div>
          {phoneExtra && <p className="tnum mt-3 max-w-xl text-sm text-ink-2">{phoneExtra}</p>}

          {/* At a glance: the three things people check before they load the car */}
          <section aria-label="At a glance" className="mt-10 grid gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:grid-cols-3">
            <Fact icon={<ShieldCheck size={18} />} label="Condition" value={condition.value} detail={condition.detail} />
            <Fact
              icon={<HandHeart size={18} />}
              label="How to give"
              value={loc.methods.map((m) => METHOD_HELP[m]?.label ?? m).join(" · ")}
              detail={loc.methods.length === 1 ? METHOD_HELP[loc.methods[0]]?.help : undefined}
            />
            <Fact icon={<Receipt size={18} />} label="Cost" value={cost.value} detail={cost.detail} />
          </section>

          <section className="mt-6 grid gap-4 sm:grid-cols-2">
            <ListCard title="Takes" tone="yes" items={loc.categories.map(categoryName)} />
            {refusals.items.length || refusals.conditions ? (
              <ListCard
                title="Won’t take"
                tone="no"
                items={[...(refusals.conditions ? [refusals.conditions] : []), ...refusals.items]}
              />
            ) : (
              <div className="rounded-3xl bg-surface p-5 ring-1 ring-line">
                <h2 className="text-lg font-medium text-no">Won&rsquo;t take</h2>
                <p className="mt-3 text-sm text-ink-2">No exclusions on file. Call ahead if you&rsquo;re unsure.</p>
              </div>
            )}
          </section>
          {(refusals.items.length > 0 || refusals.conditions) && (
            <p className="mt-3 text-sm text-ink-2">
              Have something on that list?{" "}
              <Link href="/nobody-takes-it" className="font-medium text-harbor underline-offset-4 hover:underline">
                Where things nobody takes can go
              </Link>
            </p>
          )}

          {loc.methods.length > 1 && (
            <section className="mt-12">
              <h2 className="text-xl font-medium">Ways to give</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {loc.methods.map((m) => (
                  <li key={m} className="rounded-2xl bg-surface px-4 py-3 ring-1 ring-line">
                    <p className="font-medium">{METHOD_HELP[m]?.label ?? m}</p>
                    <p className="mt-0.5 text-sm text-ink-2">{METHOD_HELP[m]?.help}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-12">
            <h2 className="flex items-center gap-2 text-xl font-medium">
              <Clock size={18} aria-hidden className="text-harbor" />
              Donation hours
            </h2>
            {loc.season && (
              <p className="mt-2 text-ink-2">
                Seasonal: {fmtDate(loc.season.from)} to {fmtDate(loc.season.to)}.
              </p>
            )}
            {loc.hours.length ? (
              <div className="mt-4 max-w-md rounded-3xl bg-surface px-5 py-2 ring-1 ring-line">
                <table className="tnum w-full text-sm">
                  <tbody>
                    {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                      const h = loc.hours.find((x) => x.day === d);
                      return (
                        <tr key={d} className="border-b border-line last:border-0">
                          <td className="py-2.5">{DAYS_LONG[d]}</td>
                          <td className={`py-2.5 text-right ${h ? "font-medium" : "text-ink-3"}`}>
                            {h ? `${fmtTime(h.opens)}–${fmtTime(h.closes)}` : "Closed"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : loc.hoursNote ? (
              <div className="mt-4 max-w-xl rounded-3xl bg-surface px-5 py-4 ring-1 ring-line">
                <p className="tnum text-ink">{loc.hoursNote}</p>
                <p className="mt-1.5 text-sm text-ink-3">As posted by the organization. Store hours can differ, so call to confirm.</p>
              </div>
            ) : (
              <p className="mt-2 text-ink-2">Hours not confirmed yet. Call before you go.</p>
            )}
            {loc.hours.length > 0 && loc.hoursNote && <p className="mt-2 text-sm text-ink-3">{loc.hoursNote}</p>}
          </section>

          {loc.notes && (
            <section className="mt-8 flex max-w-xl gap-3 rounded-2xl bg-paper-2 px-4 py-3 text-sm text-ink-2">
              <Info size={18} aria-hidden className="mt-0.5 shrink-0 text-harbor" />
              <p>
                <span className="font-medium text-ink">Good to know. </span>
                {loc.notes}
              </p>
            </section>
          )}

          {orgId && <OrgDetails orgId={orgId} />}
        </div>

        <aside className="space-y-6 lg:pt-14">
          <div className="h-72 overflow-hidden rounded-2xl ring-1 ring-line">
            <PlaceMap
              pin={{
                id: loc.id,
                lat: loc.lat,
                lng: loc.lng,
                label: loc.orgName,
                sub: addressLine ?? "Approximate location",
                approx: loc.precision !== "address",
              }}
            />
          </div>
          <div className="rounded-3xl bg-surface p-3 ring-1 ring-line">
            <div className="flex items-center gap-3">
              <span className="icon-chip" aria-hidden>
                {loc.verified ? <BadgeCheck size={20} /> : <CircleHelp size={20} />}
              </span>
              <p className="min-w-0 flex-1 leading-tight font-medium">
                {loc.verified && loc.lastVerified ? "Checked" : "Not verified yet"}
                <span className="tnum block text-sm font-normal text-ink-2">
                  {loc.verified && loc.lastVerified ? fmtDate(loc.lastVerified) : "Public sources only"}
                </span>
              </p>
              <ReportProblem id={loc.id} name={loc.orgName} />
            </div>
            <p className="mt-3 px-2 pb-1 text-sm text-ink-2">
              {loc.verified
                ? "Checked against the organization's own website and public sources. Rules change, so call ahead for big items."
                : "This listing comes from public sources gathered in Dec 2026. We haven't called or checked the organization's own site yet."}
            </p>
          </div>
          {siblings.length > 0 && (
            <div>
              <h2 className="font-display text-lg font-medium">
                {siblings.length} other {siblings.length === 1 ? "location" : "locations"}
              </h2>
              <ul className="mt-2 divide-y divide-line">
                {siblings.slice(0, 6).map(({ l, miles }) => (
                  <li key={l.id}>
                    <Link href={`/places/${l.id}`} className="flex items-baseline justify-between gap-3 py-2.5 text-sm hover:text-harbor">
                      <span className="truncate">{l.address ?? l.name}{l.cities[0] ? `, ${l.cities[0]}` : ""}</span>
                      <span className="tnum shrink-0 text-ink-3">{fmtMiles(miles)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {siblings.length > 6 && <p className="mt-1 text-sm text-ink-3">and {siblings.length - 6} more, farther from this one</p>}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Fact({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string; detail?: string }) {
  return (
    <div className="flex gap-3 bg-surface p-4">
      <span className="icon-chip size-9 shrink-0" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-sm text-ink-3">{label}</p>
        <p className="font-medium leading-snug">{value}</p>
        {detail && <p className="mt-0.5 line-clamp-3 text-sm text-ink-2">{detail}</p>}
      </div>
    </div>
  );
}

const LIST_SHOWN = 8;

// Takes / Won't take. Green and red appear only in the title and the marks,
// per the palette; the items stay ink.
function ListCard({ title, tone, items }: { title: string; tone: "yes" | "no"; items: string[] }) {
  const Mark = tone === "yes" ? Check : X;
  const row = (d: string) => (
    <li key={d} className="flex gap-2.5">
      <Mark size={18} strokeWidth={2.25} aria-hidden className={`mt-0.5 shrink-0 ${tone === "yes" ? "text-yes" : "text-no"}`} />
      <span className="first-letter:uppercase">{d}</span>
    </li>
  );
  return (
    <div className="rounded-3xl bg-surface p-5 ring-1 ring-line">
      <h2 className={`flex items-baseline justify-between text-lg font-medium ${tone === "yes" ? "text-yes" : "text-no"}`}>
        {title}
        <span className="tnum text-sm font-normal text-ink-3">{items.length}</span>
      </h2>
      <ul className="mt-3 space-y-2">{items.slice(0, LIST_SHOWN).map(row)}</ul>
      {items.length > LIST_SHOWN && (
        <details className="disclose group/all mt-2">
          <summary className="cursor-pointer list-none py-1 text-sm font-medium text-harbor [&::-webkit-details-marker]:hidden">
            <span className="group-open/all:hidden">Show {items.length - LIST_SHOWN} more</span>
            <span className="hidden group-open/all:inline">Show fewer</span>
          </summary>
          <ul className="mt-2 space-y-2">{items.slice(LIST_SHOWN).map(row)}</ul>
        </details>
      )}
    </div>
  );
}
