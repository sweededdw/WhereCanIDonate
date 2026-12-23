import type { Result } from "./search";

// UI-side grouping: one result per organization, nearest location first.
// Planet Aid alone has ~67 bins; listing each one buries everything else.

export type Group = { key: string; primary: Result; others: Result[] };

export function orgKey(r: Result) {
  return (r.loc as { orgId?: string }).orgId ?? r.loc.orgName;
}

export function groupByOrg(results: Result[]): Group[] {
  const groups = new Map<string, Group>();
  for (const r of results) {
    const k = orgKey(r);
    const g = groups.get(k);
    if (g) g.others.push(r);
    else groups.set(k, { key: k, primary: r, others: [] });
  }
  return [...groups.values()];
}

export function fmtMiles(m: number) {
  return m < 0.1 ? "< 0.1 mi" : m < 10 ? `${m.toFixed(1)} mi` : `${Math.round(m)} mi`;
}
