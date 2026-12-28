// The Suggest and Report forms don't save anything yet, so they hand over an
// email with what the visitor typed. The address comes from
// NEXT_PUBLIC_CONTACT_EMAIL. It shows on the site, and this repo is public, so
// it isn't written here. While it is unset, the forms say they can't send.
export const CONTACT_EMAIL = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim();

/** "Label: value" lines, leaving out the fields left empty. */
export function emailBody(fields: [label: string, value: string][]) {
  return fields
    .map(([label, value]) => [label, value.trim()])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

export function mailto(to: string, subject: string, body: string) {
  // Mail apps want CRLF line breaks (RFC 6068).
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))}`;
}
