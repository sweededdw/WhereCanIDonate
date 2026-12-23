import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "./SearchResults";

export const metadata: Metadata = { title: "Find a place" };

export default function SearchPage() {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <SearchResults />
    </Suspense>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-8" aria-hidden>
      <div className="h-[76px] rounded-2xl bg-surface shadow-lift" />
      <div className="mt-8 h-8 w-80 rounded-lg bg-paper-2" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-40 rounded-2xl bg-paper-2" />
          ))}
        </div>
        <div className="hidden h-[70vh] rounded-2xl bg-paper-2 lg:block" />
      </div>
    </div>
  );
}
