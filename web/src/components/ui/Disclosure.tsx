import { ChevronDown } from "lucide-react";

// One row of a minimal list that opens in place to show more. Built on
// <details>, so it works without JavaScript; the height animates through the
// `details.disclose` rule in globals.css. Rows that share a `name` behave as
// an accordion (opening one closes the others).
export function Disclosure({
  title,
  sub,
  meta,
  children,
  name,
  id,
  defaultOpen = false,
  size = "md",
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  meta?: React.ReactNode;
  children: React.ReactNode;
  name?: string;
  id?: string;
  defaultOpen?: boolean;
  size?: "md" | "lg";
}) {
  return (
    <details id={id} name={name} open={defaultOpen} className="disclose group scroll-mt-24 border-b border-line">
      <summary className="-mx-3 flex cursor-pointer list-none items-center gap-4 rounded-2xl px-3 py-4 transition-colors select-none hover:bg-ink/[0.03] [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className={`block font-medium ${size === "lg" ? "text-xl tracking-[-0.02em]" : "text-[17px]"}`}>{title}</span>
          {sub && <span className="mt-0.5 block truncate text-sm text-ink-2">{sub}</span>}
        </span>
        {meta && <span className="shrink-0 text-right text-sm text-ink-2">{meta}</span>}
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink/[0.05] text-ink-2 transition-[rotate,background-color] duration-200 ease-out group-open:rotate-180 group-hover:bg-ink/[0.08]">
          <ChevronDown size={16} aria-hidden />
        </span>
      </summary>
      <div className="pt-1 pb-7">{children}</div>
    </details>
  );
}

/** Small marigold "needed now" marker used in list rows. */
export function NeededNow({ children = "Needed now" }: { children?: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
      <span className="size-2 rounded-full bg-accent ring-2 ring-accent/30" aria-hidden />
      {children}
    </span>
  );
}
