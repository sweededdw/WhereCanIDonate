import GlassFolder, { type ArtPreset, type FolderFile } from "@/components/ui/glass-folder-cards";

// Home page: a glass folder per town, holding that town's donation guides
// (/donate/[category]/[town]). Click a folder to fan its files out; each file
// is a plain link to the guide. Every guide listed here is prerendered.

const GUIDES: { category: string; name: string; art?: ArtPreset }[] = [
  { category: "household", name: "Household goods" },
  { category: "food", name: "Food", art: "flag" },
  { category: "books", name: "Books" },
  { category: "clothing", name: "Clothing", art: "sky" },
];

const TOWNS: { slug: string; name: string; art: ArtPreset; seed: number; tone: "light" | "dark" }[] = [
  { slug: "boston", name: "Boston", art: "harbor", seed: 3, tone: "light" },
  { slug: "cambridge", name: "Cambridge", art: "marigold", seed: 7, tone: "light" },
  { slug: "somerville", name: "Somerville", art: "tide", seed: 11, tone: "dark" },
];

function filesFor(town: string): FolderFile[] {
  return GUIDES.map((g) => ({ name: g.name, art: g.art, href: `/donate/${g.category}/${town}` }));
}

export function TownGuides() {
  return (
    <section aria-labelledby="town-guides-title" className="mx-auto max-w-7xl px-4 pt-28 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="town-guides-title" className="text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
          Guides by town
        </h2>
        <p className="mt-3 text-ink-2">Open a folder to see where that town&rsquo;s clothing, books, food and household goods can go.</p>
      </div>
      <div className="mt-10 grid grid-cols-1 items-end justify-items-center gap-x-10 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
        {TOWNS.map((t, i) => (
          <GlassFolder
            key={t.slug}
            label={t.name}
            meta={`${GUIDES.length} guides`}
            art={t.art}
            seed={t.seed}
            tone={t.tone}
            action="none"
            files={filesFor(t.slug)}
            width={300}
            appearDelay={i * 140}
          />
        ))}
      </div>
    </section>
  );
}
