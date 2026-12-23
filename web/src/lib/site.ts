// The public address of the site, for the sitemap and robots.txt. The domain
// isn't settled yet: set NEXT_PUBLIC_SITE_URL in Vercel once it is.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://wherecanidonate.com").replace(/\/$/, "");
