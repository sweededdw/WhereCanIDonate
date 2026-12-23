import Link from "next/link";
import { ArrowRight, ArrowUpRight, Scale } from "lucide-react";
import type { DisposalGuide, DisposalStep } from "@/data/disposal";

function StepLink({ step }: { step: DisposalStep }) {
  if (!step.href || !step.link) return null;
  const cls = "mt-1.5 inline-flex items-center gap-1 text-[15px] font-medium text-harbor underline-offset-4 hover:underline";
  return step.href.startsWith("/") ? (
    <Link href={step.href} className={cls}>
      {step.link}
      <ArrowRight size={15} aria-hidden />
    </Link>
  ) : (
    <a href={step.href} target="_blank" rel="noreferrer" className={cls}>
      {step.link}
      <ArrowUpRight size={15} aria-hidden />
    </a>
  );
}

export function DisposalSteps({ guide }: { guide: DisposalGuide }) {
  return (
    <ul className="space-y-5">
      {guide.steps.map((s) => (
        <li key={s.title} className="relative pl-6">
          <span className="absolute top-[0.55em] left-0 size-2 rounded-full bg-primary" aria-hidden />
          <p className="font-medium">{s.title}</p>
          <p className="mt-1 text-ink-2">{s.body}</p>
          <StepLink step={s} />
        </li>
      ))}
    </ul>
  );
}

export function LawNote({ guide }: { guide: DisposalGuide }) {
  if (!guide.law) return null;
  return (
    <p className="flex gap-2.5 rounded-2xl bg-paper-2 px-4 py-3 text-[15px] text-ink-2">
      <Scale size={18} aria-hidden className="mt-0.5 shrink-0 text-ink-3" />
      <span>
        {guide.law}{" "}
        {guide.lawHref && (
          <a href={guide.lawHref} target="_blank" rel="noreferrer" className="font-medium text-ink underline underline-offset-2">
            MassDEP guide
          </a>
        )}
      </span>
    </p>
  );
}

/** Shown when a search comes back empty and a guide fits the item. */
export function DisposalCard({ guide }: { guide: DisposalGuide }) {
  return (
    <section aria-labelledby="nobody" className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
      <p className="text-sm font-medium text-ink-2">If nobody takes it</p>
      <h2 id="nobody" className="mt-1 text-xl font-medium tracking-[-0.02em]">
        {guide.title}
      </h2>
      <p className="mt-2 text-ink-2">{guide.why}</p>
      <div className="mt-6">
        <DisposalSteps guide={guide} />
      </div>
      {guide.law && (
        <div className="mt-6">
          <LawNote guide={guide} />
        </div>
      )}
      <Link href={`/nobody-takes-it#${guide.slug}`} className="btn btn-soft mt-6 px-4 py-2 text-sm">
        More on things nobody takes
      </Link>
    </section>
  );
}

/** One line under the results, for anyone whose item is in rough shape. */
export function DisposalLink({ guide }: { guide: DisposalGuide }) {
  return (
    <p className="mt-10 border-t border-line pt-6 text-[15px] text-ink-2">
      Can&rsquo;t donate it as it is?{" "}
      <Link href={`/nobody-takes-it#${guide.slug}`} className="font-medium text-harbor underline-offset-4 hover:underline">
        What to do with {guide.title.charAt(0).toLowerCase() + guide.title.slice(1)}
      </Link>
    </p>
  );
}
