"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Pin } from "./ResultsMap";

const ResultsMap = dynamic(() => import("./ResultsMap").then((m) => m.ResultsMap), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-paper-2" />,
});

export function PlaceMap({ pin }: { pin: Pin }) {
  return <ResultsMap pins={[pin]} origin={null} activeId={pin.id} />;
}

const KINDS = [
  { value: "closed", label: "It's closed or moved" },
  { value: "wrong_hours", label: "The hours are wrong" },
  { value: "not_accepting", label: "They no longer take something listed" },
  { value: "other", label: "Something else" },
];

// Prototype: stores nothing. In production this inserts a `reports` row (see /workup).
export function ReportProblem({ name }: { name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState("closed");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    const onClose = () => setTimeout(() => setSent(false), 200);
    d?.addEventListener("close", onClose);
    return () => d?.removeEventListener("close", onClose);
  }, []);

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="btn btn-soft h-9 px-4 text-sm">
        Report a problem
      </button>
      <dialog
        ref={dialog}
        className="pop m-auto w-[min(92vw,460px)] rounded-2xl bg-surface p-0 text-ink shadow-pop backdrop:bg-ink/30"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        {sent ? (
          <div className="p-6">
            <p className="font-display text-xl font-semibold">Thanks, we&rsquo;ll check it.</p>
            <p className="mt-2 text-ink-2">
              Someone will call or check {name}&rsquo;s site and update the listing. Reports like yours are how this stays accurate.
            </p>
            <button className="btn btn-soft mt-6 h-10 px-5" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>
        ) : (
          <form
            className="p-6"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <p className="font-display text-xl font-semibold">What&rsquo;s wrong with this listing?</p>
            <fieldset className="mt-4 space-y-2">
              <legend className="sr-only">Problem type</legend>
              {KINDS.map((k) => (
                <label key={k.value} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 hover:bg-paper-2">
                  <input type="radio" name="kind" value={k.value} checked={kind === k.value} onChange={() => setKind(k.value)} className="accent-[var(--color-harbor)]" />
                  {k.label}
                </label>
              ))}
            </fieldset>
            <label className="mt-4 block text-sm font-medium" htmlFor="report-msg">
              Details (optional)
            </label>
            <textarea id="report-msg" rows={3} className="field mt-1.5 resize-none" />
            <div className="mt-6 flex justify-between gap-3">
              <button type="button" className="btn btn-soft h-11 px-5" onClick={() => dialog.current?.close()}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary h-11 px-5">
                Send report
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
