import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { DISPOSAL } from "@/data/disposal";
import { DisposalSteps, LawNote } from "@/components/NobodyTakesIt";

export const metadata: Metadata = {
  title: "When nobody takes it",
  description:
    "What to do with mattresses, worn-out clothes, old electronics, appliances, expired car seats, paint and other things charities can't accept, in Boston and Massachusetts.",
};

const FIRST = [
  {
    title: "Give it away directly",
    body: "Neighbors often want what a charity can't take: an older couch, a working printer, half a bag of potting soil. Post it on a local Buy Nothing group, Facebook Marketplace or the free section of Craigslist.",
  },
  {
    title: "Look it up in the Recyclopedia",
    body: "The state's recycling guide tells you whether something goes in the recycling bin, the trash or somewhere else.",
    href: "https://recyclesmartma.org/",
    link: "Recycle Smart MA",
  },
  {
    title: "Ask your town",
    body: "Your public works department or transfer station knows what it takes, what it charges and when its collection days are.",
  },
];

export default function NobodyTakesItPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-14">
      <h1 className="page-title">When nobody takes it</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-2">
        Some things are too worn, too big or too risky for a charity to pass on. Here&rsquo;s where they can go instead, so
        they don&rsquo;t end up in the trash.
      </p>

      <section className="mt-12 rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8" aria-labelledby="first">
        <h2 id="first" className="text-xl font-medium tracking-[-0.02em]">
          Before you throw anything out
        </h2>
        <ul className="mt-5 space-y-5">
          {FIRST.map((f) => (
            <li key={f.title} className="relative pl-6">
              <span className="absolute top-[0.55em] left-0 size-2 rounded-full bg-primary" aria-hidden />
              <p className="font-medium">{f.title}</p>
              <p className="mt-1 text-ink-2">{f.body}</p>
              {f.href && (
                <a
                  href={f.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-[15px] font-medium text-harbor underline-offset-4 hover:underline"
                >
                  {f.link}
                  <ArrowUpRight size={15} aria-hidden />
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label="Items on this page" className="mt-14">
        <h2 className="text-sm font-medium text-ink-2">Jump to</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {DISPOSAL.map((g) => (
            <li key={g.slug}>
              <a href={`#${g.slug}`} className="btn btn-soft h-9 px-3.5 text-sm">
                {g.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-10">
        {DISPOSAL.map((g) => (
          <section key={g.slug} id={g.slug} aria-labelledby={`${g.slug}-h`} className="scroll-mt-24 border-t border-line py-10">
            <h2 id={`${g.slug}-h`} className="text-2xl font-medium tracking-[-0.02em]">
              {g.title}
            </h2>
            <p className="mt-2 max-w-2xl text-ink-2">{g.why}</p>
            <div className="mt-6">
              <DisposalSteps guide={g} />
            </div>
            {g.law && (
              <div className="mt-6">
                <LawNote guide={g} />
              </div>
            )}
          </section>
        ))}
      </div>

      <p className="border-t border-line pt-8 text-sm text-ink-3">
        Rules and fees change by town. Check with yours before a big cleanout.
      </p>
    </div>
  );
}
