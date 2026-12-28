// The public address of the site, for the sitemap, robots.txt and links in
// emails. Set NEXT_PUBLIC_SITE_URL in Vercel once there is a domain. Don't use
// wherecanidonate.com here: someone else owns it.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://wherecanidonate.vercel.app").replace(/\/$/, "");
