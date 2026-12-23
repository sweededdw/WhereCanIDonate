"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CircleCheck, Send } from "lucide-react";
import { METHODS } from "@/lib/search";
import { TOWN_NAMES } from "@/lib/places";
import { Disclosure } from "@/components/ui/Disclosure";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

// Prototype: nothing is saved. In production this inserts into a
// `suggestions` table that feeds the admin review queue.
export function SuggestForm() {
  const sp = useSearchParams();
  const [sent, setSent] = useState(false);
  const [role, setRole] = useState<"donor" | "organizer">(sp.get("kind") === "drive" ? "organizer" : "donor");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const emailBad = email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (sent) {
    return (
      <div className="pop rounded-3xl bg-surface p-8 ring-1 ring-line">
        <span className="grid size-12 place-items-center rounded-full bg-yes/10 text-yes" aria-hidden>
          <CircleCheck size={26} />
        </span>
        <p className="mt-5 font-display text-2xl font-semibold" role="status">Got it. Thank you.</p>
        <p className="mt-3 text-ink-2">
          We&rsquo;ll call or check {name || "the place"} to confirm what they take and when they&rsquo;re open. Most suggestions go live within a week.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/" className="btn btn-primary px-5 py-2.5">Back to search</Link>
          <button className="btn btn-quiet px-5 py-2.5" onClick={() => { setSent(false); setName(""); }}>
            Suggest another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="space-y-8 rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        setTouched({ name: true, email: true });
        if (!name.trim() || emailBad) return;
        setSent(true);
      }}
    >
      <fieldset>
        <legend className="font-medium">You are</legend>
        <div className="mt-3">
          <SegmentedControl
            label="You are"
            value={role}
            onChange={setRole}
            options={[
              { value: "donor", label: "Someone who gave there" },
              { value: "organizer", label: "From the organization" },
            ]}
          />
        </div>
      </fieldset>

      <Field label="Name of the place or drive" error={touched.name && !name.trim() ? "Add a name so we can find it." : null}>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setTouched((t) => ({ ...t, name: true }))} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-[1fr_160px]">
        <Field label="Street address">
          <input className="field" autoComplete="street-address" />
        </Field>
        <Field label="Town">
          <input className="field" autoComplete="address-level2" list="suggest-towns" />
          <datalist id="suggest-towns">
            {TOWN_NAMES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </Field>
      </div>

      <Field label="What do they take?" hint="In your own words, like “kids’ winter coats, new toys”">
        <textarea className="field resize-none" rows={3} defaultValue={sp.get("item") ?? ""} />
      </Field>

      <div className="border-t border-line">
        <Disclosure title="More details" sub="Optional. Helps us check it faster">
          <div className="space-y-8 pt-2">
          <Field label="Anything they turn away?">
            <textarea className="field resize-none" rows={2} />
          </Field>

          <fieldset>
            <legend className="font-medium">How do people give?</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {METHODS.map((m) => (
                <label key={m.value} className="chip cursor-pointer has-[:checked]:bg-accent has-[:checked]:font-medium has-[:checked]:text-ink">
                  <input type="checkbox" className="sr-only" />
                  {m.label}
                </label>
              ))}
            </div>
          </fieldset>

          <Field label="Website or source" hint="Where you saw this, so we can check it">
            <input className="field" type="url" placeholder="https://" />
          </Field>
          </div>
        </Disclosure>
      </div>

      <Field
        label={role === "organizer" ? "Your email" : "Your email (optional)"}
        hint={role === "organizer" ? "We'll confirm with you, and you can claim the listing later." : "Only if you'd like to hear when it's live."}
        error={touched.email && emailBad ? "That email doesn't look right." : null}
      >
        <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched((t) => ({ ...t, email: true }))} />
      </Field>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-6">
        <button type="submit" className="btn btn-primary h-12 px-6 text-base max-sm:w-full">
          <Send size={17} aria-hidden className="nudge-ne" />
          Send suggestion
        </button>
        <p className="text-sm text-ink-3">Only the name is required.</p>
      </div>
    </form>
  );
}

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string | null; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-medium">{label}</span>
      {hint && <span className="mt-0.5 block text-sm text-ink-3">{hint}</span>}
      <span className="mt-2 block">{children}</span>
      {error && <span className="mt-1.5 block text-sm text-no">{error}</span>}
    </label>
  );
}
