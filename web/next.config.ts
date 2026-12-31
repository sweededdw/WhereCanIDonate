import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The site's first address. Old links and search results go to the same page
  // on the real domain, so the two never compete. /api/cron stays put: Vercel
  // Cron calls it on this address and doesn't follow redirects.
  redirects: async () => [
    {
      source: "/:path((?!api/cron/).*)",
      has: [{ type: "host", value: "wherecanidonate.vercel.app" }],
      destination: "https://www.canidonatethis.com/:path",
      permanent: true,
    },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const PAGES = ["tsx", "ts", "jsx", "js"];

// Pages named page.dev.tsx (/admin, /workup and the previews) exist only in
// `next dev`. A production build leaves them out, so they return 404 there.
export default function config(phase: string): NextConfig {
  return { ...nextConfig, pageExtensions: phase === PHASE_DEVELOPMENT_SERVER ? ["dev.tsx", ...PAGES] : PAGES };
}
