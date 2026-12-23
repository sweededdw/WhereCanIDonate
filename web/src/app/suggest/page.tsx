import type { Metadata } from "next";
import { Suspense } from "react";
import { BadgeCheck, PhoneCall, Search } from "lucide-react";
import { SuggestForm } from "./SuggestForm";

export const metadata: Metadata = { title: "Suggest a place" };

const NEXT = [
  { icon: <Search size={18} />, title: "We look it up", body: "We read the place's own website and any public listings." },
  { icon: <PhoneCall size={18} />, title: "We check the details", body: "What they take, what they turn away, and when they're open." },
  { icon: <BadgeCheck size={18} />, title: "It goes live", body: "Usually within a week. Tell us your email to hear when." },
];

export default function SuggestPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 pt-14">
      <h1 className="page-title">Suggest a place</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-2">
        Know a pantry, shelter, thrift store or drive that takes donations? Tell us what you know. We&rsquo;ll check it before it goes live.
      </p>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_300px]">
        <Suspense fallback={<div className="h-[640px] rounded-3xl bg-surface ring-1 ring-line" />}>
          <SuggestForm />
        </Suspense>

        <aside className="lg:sticky lg:top-8">
          <h2 className="text-sm font-medium text-ink-2">What happens next</h2>
          <ol className="mt-4 grid gap-5">
            {NEXT.map((n) => (
              <li key={n.title} className="flex gap-3">
                <span className="icon-chip size-9 shrink-0" aria-hidden>
                  {n.icon}
                </span>
                <div>
                  <p className="font-medium">{n.title}</p>
                  <p className="mt-0.5 text-sm text-ink-2">{n.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 rounded-2xl bg-paper-2 px-4 py-3 text-sm text-ink-2">
            The most useful detail is what they <span className="font-medium text-ink">won&rsquo;t</span> take. It saves people a wasted trip.
          </p>
        </aside>
      </div>
    </div>
  );
}
