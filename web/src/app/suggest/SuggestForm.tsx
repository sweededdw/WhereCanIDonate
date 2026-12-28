"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Mail } from "lucide-react";
import { METHODS } from "@/lib/search";
import { CONTACT_EMAIL, emailBody } from "@/lib/contact";
import { TOWN_NAMES } from "@/lib/places";
import { EmailHandoff } from "@/components/EmailHandoff";
import { Disclosure } from "@/components/ui/Disclosure";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

// The card is shorter than the form, so without this a phone shows its bottom half.
function showTop(heading: HTMLHeadingElement | null) {
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ block: "start" });
}

// Nothing is saved yet: the form turns into an email the visitor sends. Later it
// inserts into the `suggestions` table (see supabase/README.md).
export function SuggestForm() {
  const sp = useSearchParams();
  const [draft, setDraft] = useState<string | null>(null);
  const [role, setRole] = useState<"donor" | "organizer">(sp.get("kind") === "drive" ? "organizer" : "donor");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const emailBad = email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const ready = draft !== null && (
    <div className="pop rounded-3xl bg-surface p-8 ring-1 ring-line">
      <h2 ref={showTop} tabIndex={-1} className="scroll-mt-32 font-display text-2xl font-semibold outline-none">{CONTACT_EMAIL ? "Your suggestion is ready to send" : "Not sent"}</h2>
      <EmailHandoff subject={`Suggestion: ${name.trim()}`} body={draft} />
      <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
        <button type="button" className="btn btn-quiet px-5 py-2.5" onClick={() => setDraft(null)}>Change something</button>
        <Link href="/" className="btn btn-quiet px-5 py-2.5">Back to search</Link>
      </div>
    </div>
  );

  // The form stays mounted while hidden, so "Change something" keeps every answer.
  return (
    <>
      {ready}
      <form
        hidden={draft !== null}
        className="space-y-8 rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          setTouched({ name: true, email: true });
          if (!name.trim() || emailBad) return;
          const f = new FormData(e.currentTarget);
          const text = (key: string) => String(f.get(key) ?? "");
          setDraft(
            emailBody([
              ["Place or drive", name],
              ["From", role === "organizer" ? "The organization" : "Someone who gave there"],
              ["Street address", text("address")],
              ["Town", text("town")],
              ["Takes", text("takes")],
              ["Turns away", text("turnsAway")],
              ["How people give", f.getAll("methods").join(", ")],
              ["Website or source", text("website")],
              ["Reply to", email],
            ]),
          );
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
            <input name="address" className="field" autoComplete="street-address" />
          </Field>
          <Field label="Town">
            <input name="town" className="field" autoComplete="address-level2" list="suggest-towns" />
            <datalist id="suggest-towns">
              {TOWN_NAMES.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </Field>
        </div>

        <Field label="What do they take?" hint="In your own words, like “kids’ winter coats, new toys”">
          <textarea name="takes" className="field resize-none" rows={3} defaultValue={sp.get("item") ?? ""} />
        </Field>

        <div className="border-t border-line">
          <Disclosure title="More details" sub="Optional. Helps us check it faster">
            <div className="space-y-8 pt-2">
            <Field label="Anything they turn away?">
              <textarea name="turnsAway" className="field resize-none" rows={2} />
            </Field>

            <fieldset>
              <legend className="font-medium">How do people give?</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {METHODS.map((m) => (
                  <label key={m.value} className="chip cursor-pointer has-[:checked]:bg-accent has-[:checked]:font-medium has-[:checked]:text-ink">
                    <input type="checkbox" name="methods" value={m.label} className="sr-only" />
                    {m.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <Field label="Website or source" hint="Where you saw this, so we can check it">
              <input name="website" className="field" type="url" placeholder="https://" />
            </Field>
            </div>
          </Disclosure>
        </div>

        <Field
          label={role === "organizer" ? "Your email" : "Your email (optional)"}
          hint="So we can write back with a question."
          error={touched.email && emailBad ? "That email doesn't look right." : null}
        >
          <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched((t) => ({ ...t, email: true }))} />
        </Field>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-6">
          <button type="submit" className="btn btn-primary h-12 px-6 text-base max-sm:w-full">
            <Mail size={17} aria-hidden />
            {CONTACT_EMAIL ? "Write the email" : "Write it up"}
          </button>
          <p className="text-sm text-ink-3">{CONTACT_EMAIL ? "Only the name is required." : "This form can’t send yet. You’ll get a copy of what you wrote."}</p>
        </div>
      </form>
    </>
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
