import { FilingCabinet } from "@/components/FilingCabinet";
import { SearchForm } from "@/components/SearchForm";
import { SITE_URL } from "@/lib/site";

// Tells Google what to call the site, and which logo is ours.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: "CanIDonateThis", alternateName: ["Can I Donate This", "canidonatethis.com"], url: `${SITE_URL}/` },
    { "@type": "Organization", name: "CanIDonateThis", url: `${SITE_URL}/`, logo: `${SITE_URL}/logo.png` },
  ],
};

// The front page is a headline and the search bar, on a tinted rounded panel,
// with the filing cabinet of the site's other pages below it. The sections
// that used to sit under it are in src/components/HomeSections.tsx.
export default function Home() {
  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <section className="px-4 pt-4 sm:px-6">
      <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-paper-2 px-5 py-20 sm:rounded-[3rem] sm:px-10 sm:py-28">
        {/* Soft light from above, so the panel doesn't read as flat. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_50%_0%,color-mix(in_srgb,var(--color-primary)_9%,transparent),transparent)]"
        />
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-10 text-center sm:gap-12">
          <div className="flex flex-col items-center gap-5">
            <h1 className="hero-title reveal">
              Where can I<br />donate this?
            </h1>
            <p className="lede reveal max-w-xl [animation-delay:120ms]">
              Tell us what you&rsquo;re giving and your ZIP or town. We&rsquo;ll show who nearby takes it,
              when they&rsquo;re open, and what they turn away.
            </p>
          </div>
          <div className="reveal w-full text-left [animation-delay:240ms]">
            <SearchForm />
          </div>
        </div>
      </div>
    </section>
    <FilingCabinet />
    </>
  );
}
