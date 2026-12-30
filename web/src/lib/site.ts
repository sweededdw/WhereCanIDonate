// The public address of the site, for the sitemap, robots.txt and links in
// emails. The address without www redirects here. NEXT_PUBLIC_SITE_URL overrides it.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.canidonatethis.com").replace(/\/$/, "");
