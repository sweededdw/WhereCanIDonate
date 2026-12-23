"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const LINKS = [
  ["/", "Home"],
  ["/categories", "Categories"],
  ["/needed-now", "Needed now"],
  ["/drives", "Drives"],
  ["/suggest", "Suggest a place"],
  ["/workup", "Site plan"],
  ["/admin", "Admin"],
] as const;

export function MobileMenu() {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  // Close after navigating, and when tapping outside.
  useEffect(() => {
    ref.current?.removeAttribute("open");
  }, [pathname]);
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) ref.current.removeAttribute("open");
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  return (
    <details ref={ref} className="relative">
      <summary className="btn btn-accent h-11 cursor-pointer list-none px-5 [&::-webkit-details-marker]:hidden">
        Menu
      </summary>
      <div className="pop absolute right-0 z-20 mt-2 flex w-56 flex-col rounded-2xl bg-surface p-2 shadow-pop">
        {LINKS.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            onClick={() => ref.current?.removeAttribute("open")}
            aria-current={pathname === href ? "page" : undefined}
            className={`rounded-xl px-3.5 py-2.5 hover:bg-paper-2 ${pathname === href ? "bg-paper-2 font-medium" : ""}`}
          >
            {label}
          </Link>
        ))}
      </div>
    </details>
  );
}
