import type { Metadata } from "next";
import Link from "next/link";
import { MobileMenu } from "@/components/MobileMenu";
import { HeaderNav } from "@/components/HeaderNav";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "WhereCanIDonate — find who takes what you're giving",
    template: "%s · WhereCanIDonate",
  },
  description:
    "Type what you're giving and your ZIP or town. See nearby places that will take it, when they're open, and what they turn away. Boston and towns within 30 miles.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Loaded as stylesheets so dev works offline-from-server; self-host before launch. */}
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=switzer@400,500,600&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif&display=swap"
        />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="fixed top-3 left-3 z-50 -translate-y-[300%] rounded-full bg-paper px-4 py-2.5 font-medium shadow-pop transition-[translate] focus:translate-y-0"
        >
          Skip to main content
        </a>
        <div className="px-4 pt-3 pb-1 text-center text-xs text-ink-2">
          Prototype · Boston and towns within 30 miles · Details come from each group&rsquo;s own website, so call ahead before a big drop-off
        </div>
        <header className="sticky top-0 z-30 bg-paper/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
            <Link href="/" aria-label="WhereCanIDonate home" className="flex items-center gap-2 text-lg font-medium tracking-[-0.03em]">
              <Logo />
              WhereCanIDonate
            </Link>
            <HeaderNav />
            {/* Small screens: one primary link + a menu. <details> works without JS. */}
            <div className="flex items-center gap-2 text-sm lg:hidden">
              <Link href="/" className="btn btn-quiet hidden h-11 px-4 min-[420px]:inline-flex">
                Find a place
              </Link>
              <MobileMenu />
            </div>
          </div>
        </header>
        <main id="main" className="flex-1">{children}</main>
        <footer className="mt-32 pb-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col items-center gap-6 border-t border-line pt-14 text-center">
              <Logo size={36} />
              <p className="max-w-md text-[15px] leading-relaxed text-ink-2">
                A directory for giving things away. We don&rsquo;t handle money or
                donations; we point you to the people who do.
              </p>
              <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]">
                <Link href="/" className="link-quiet">Home</Link>
                <Link href="/needed-now" className="link-quiet">Needed now</Link>
                <Link href="/drives" className="link-quiet">Seasonal drives</Link>
                <Link href="/nobody-takes-it" className="link-quiet">When nobody takes it</Link>
                <Link href="/donate/books/cambridge" className="link-quiet">Donate books in Cambridge</Link>
                <Link href="/donate/furniture/boston" className="link-quiet">Donate furniture in Boston</Link>
                <Link href="/suggest" className="link-quiet">Suggest a place</Link>
                <Link href="/workup" className="link-quiet">Site plan</Link>
              </nav>
              <p className="text-sm text-ink-3">
                Something wrong? Every listing has a &ldquo;Report a problem&rdquo; button.
              </p>
              <p className="max-w-md text-xs leading-relaxed text-ink-3">
                ZIP code and town locations from{" "}
                <a href="https://www.geonames.org/" className="underline underline-offset-2 hover:text-ink-2">GeoNames</a>
                {" "}(
                <a href="https://creativecommons.org/licenses/by/4.0/" className="underline underline-offset-2 hover:text-ink-2">CC BY 4.0</a>
                ) and the U.S. Census Bureau.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}


function Logo({ size = 22 }: { size?: number }) {
  // A pin with a heart-shaped notch: "place" + "give".
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M12 22s7-6.2 7-12.2A7 7 0 0 0 5 9.8C5 15.8 12 22 12 22Z"
        fill="var(--color-harbor)"
      />
      <path
        d="M12 13.2s-3-1.9-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.1-3 4-3 4Z"
        fill="var(--color-flag)"
      />
    </svg>
  );
}
