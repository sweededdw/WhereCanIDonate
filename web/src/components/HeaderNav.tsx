"use client";

import { House } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Desktop header links. The front page (the big search bar) is "Home";
// the current page's link is marked so people can see where they are.
const LINKS = [
  ["/categories", "Categories"],
  ["/needed-now", "Needed now"],
  ["/drives", "Drives"],
  ["/suggest", "Suggest a place"],
  ["/workup", "Site plan"],
  ["/admin", "Admin"],
] as const;

function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function HeaderNav() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const linkClass = (href: string) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 transition-colors hover:bg-paper-2 hover:text-ink ${
      isCurrent(pathname, href) ? "bg-paper-2 font-medium text-ink" : ""
    }`;

  return (
    <nav aria-label="Main" className="hidden min-h-11 items-center gap-1 text-[15px] whitespace-nowrap text-ink-2 lg:flex">
      <Link href="/" aria-current={onHome ? "page" : undefined} className={linkClass("/")}>
        <House size={16} aria-hidden />
        Home
      </Link>
      {LINKS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={isCurrent(pathname, href) ? "page" : undefined} className={linkClass(href)}>
          {label}
        </Link>
      ))}
      {/* On the front page the big search bar is already the main action. */}
      {!onHome && (
        <Link href="/" className="btn btn-primary ml-3 h-11 px-5">
          Find a place
        </Link>
      )}
    </nav>
  );
}
