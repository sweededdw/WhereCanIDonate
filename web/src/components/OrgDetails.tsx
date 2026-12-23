import raw from "@/data/orgs.json";
import { ExternalLink } from "lucide-react";
import { Disclosure, NeededNow } from "@/components/ui/Disclosure";
import { fmtDate } from "@/lib/search";

// The longer detail for one organization, from the research import
// (scripts/import-research.ts writes src/data/orgs.json). Everything here was
// read on the organization's own website on the date shown at the bottom.

export type OrgDetail = {
  name: string;
  mission: string | null;
  website: string | null;
  donationUrl: string | null;
  wishlistUrl: string | null;
  accepts: string[];
  doesNotAccept: string[];
  urgentNow: string[];
  giftCards: string[];
  whoCanDonate: string | null;
  fees: string[];
  pickup: string[];
  seasonal: string[];
  sources: string[];
  verified: boolean;
  lastChecked: string;
};

export const ORGS = raw as unknown as Record<string, OrgDetail>;

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function Items({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-ink-2 marker:text-ink-3">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

export function OrgDetails({ orgId }: { orgId?: string | null }) {
  const org = orgId ? ORGS[orgId] : undefined;
  if (!org) return null;
  const checked = fmtDate(org.lastChecked);
  const links = [
    org.donationUrl && org.donationUrl !== org.website ? { href: org.donationUrl, label: "Their donation page" } : null,
    org.wishlistUrl ? { href: org.wishlistUrl, label: "Their wish list" } : null,
  ].filter((x): x is { href: string; label: string } => x !== null);

  return (
    <section className="mt-14">
      <h2 className="text-xl font-medium">About {org.name}</h2>
      {org.mission && <p className="mt-2 max-w-2xl text-ink-2">{org.mission}</p>}

      {org.urgentNow.length > 0 && (
        <div className="mt-6 rounded-3xl bg-accent-soft p-5">
          <NeededNow />
          <Items items={org.urgentNow} />
          <p className="mt-3 text-sm text-ink-2">From their site on {checked}. Lists like this change often.</p>
        </div>
      )}

      <div className="mt-6 border-t border-line">
        {org.accepts.length > 0 && (
          <Disclosure title="What they ask for, in their words" meta={<span className="tnum text-ink-3">{org.accepts.length}</span>}>
            <Items items={org.accepts} />
          </Disclosure>
        )}
        {org.giftCards.length > 0 && (
          <Disclosure title="Gift cards they ask for" meta={<span className="tnum text-ink-3">{org.giftCards.length}</span>}>
            <p className="text-ink-2">{org.giftCards.join(", ")}</p>
          </Disclosure>
        )}
        {org.pickup.length > 0 && (
          <Disclosure title="Pickup">
            <Items items={org.pickup} />
          </Disclosure>
        )}
        {org.seasonal.length > 0 && (
          <Disclosure title="Dates and timing">
            <Items items={org.seasonal} />
          </Disclosure>
        )}
        <Disclosure title="Where this comes from" sub={`Read on their own website on ${checked}`}>
          <p className="max-w-2xl text-ink-2">Rules and hours change, so check before a long trip.</p>
          {links.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-2">
              {links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn btn-soft h-9 px-4 text-sm">
                  {l.label}
                  <ExternalLink size={14} aria-hidden className="nudge-ne" />
                </a>
              ))}
            </p>
          )}
          {org.sources.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              {org.sources.map((s) => (
                <li key={s} className="truncate">
                  <a href={s} target="_blank" rel="noreferrer" className="text-ink-2 underline decoration-line-strong hover:text-ink">
                    {host(s)}
                    <span className="text-ink-3">{s.replace(/^https?:\/\/[^/]+/, "").replace(/\/$/, "")}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Disclosure>
      </div>
    </section>
  );
}
