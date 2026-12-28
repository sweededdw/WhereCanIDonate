"use client";

import { useState } from "react";
import { Copy, Mail } from "lucide-react";
import { CONTACT_EMAIL, mailto } from "@/lib/contact";

/** Shown after a form is filled in: nothing has been sent, here is the email to send. */
export function EmailHandoff({ subject, body }: { subject: string; body: string }) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <>
      <p className="mt-2 text-ink-2" role="status">
        {CONTACT_EMAIL ? (
          <>
            Nothing has been sent yet. Open the email below and press send in your mail app, or write to{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="break-all text-harbor underline underline-offset-4">{CONTACT_EMAIL}</a>.
          </>
        ) : (
          "We can’t take messages through the site yet, so nothing was sent. You can copy what you wrote and keep it."
        )}
      </p>
      <pre className="mt-4 max-h-56 overflow-auto rounded-xl bg-paper-2 px-4 py-3 font-sans text-sm break-words whitespace-pre-wrap">{body}</pre>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {CONTACT_EMAIL && (
          <a href={mailto(CONTACT_EMAIL, subject, body)} className="btn btn-primary h-11 px-5">
            <Mail size={17} aria-hidden />
            Open the email
          </a>
        )}
        <button type="button" onClick={copy} className="btn btn-soft h-11 px-5">
          <Copy size={16} aria-hidden />
          Copy the text
        </button>
        <span className="text-sm text-ink-2" role="status">
          {copied === "yes" ? "Copied." : copied === "failed" ? "Couldn’t copy. Select the text above instead." : ""}
        </span>
      </div>
    </>
  );
}
