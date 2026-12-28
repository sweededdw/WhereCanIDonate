"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { CONTACT_EMAIL, emailBody } from "@/lib/contact";
import { SITE_URL } from "@/lib/site";
import { EmailHandoff } from "./EmailHandoff";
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

// Nothing is saved yet: the report turns into an email the visitor sends. Later it
// inserts into the `reports` table (see supabase/README.md).
export function ReportProblem({ id, name }: { id: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState("closed");
  const [draft, setDraft] = useState<string | null>(null);

  useEffect(() => {
    const d = dialog.current;
    const onClose = () => setTimeout(() => setDraft(null), 200);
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
        {draft !== null ? (
          <div className="p-6">
            <p className="font-display text-xl font-semibold">{CONTACT_EMAIL ? "Your report is ready to send" : "Not sent"}</p>
            <EmailHandoff subject={`Problem with a listing: ${name}`} body={draft} />
            <button type="button" className="btn btn-quiet mt-5 h-10 px-5" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>
        ) : (
          <form
            className="p-6"
            onSubmit={(e) => {
              e.preventDefault();
              setDraft(
                emailBody([
                  ["Listing", name],
                  ["Page", `${SITE_URL}/places/${id}`],
                  ["Problem", KINDS.find((k) => k.value === kind)!.label],
                  ["Details", String(new FormData(e.currentTarget).get("details") ?? "")],
                ]),
              );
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
            <textarea id="report-msg" name="details" rows={3} className="field mt-1.5 resize-none" />
            <div className="mt-6 flex justify-between gap-3">
              <button type="button" className="btn btn-soft h-11 px-5" onClick={() => dialog.current?.close()}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary h-11 px-5">
                {CONTACT_EMAIL ? "Write the email" : "Write it up"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
