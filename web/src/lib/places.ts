// Approximate ZIP centroids for the Boston metro launch market.
// Prototype only: production geocodes the ZIP (or address) with Mapbox/Google.

export type Point = { lat: number; lng: number };

export const ZIPS: Record<string, Point & { town: string }> = {
  "02108": { town: "Boston (Beacon Hill)", lat: 42.3576, lng: -71.0646 },
  "02109": { town: "Boston (North End)", lat: 42.3631, lng: -71.0537 },
  "02110": { town: "Boston (Financial District)", lat: 42.3573, lng: -71.0533 },
  "02111": { town: "Boston (Chinatown)", lat: 42.3504, lng: -71.0605 },
  "02113": { town: "Boston (North End)", lat: 42.3651, lng: -71.0555 },
  "02114": { town: "Boston (West End)", lat: 42.3611, lng: -71.0683 },
  "02115": { town: "Boston (Fenway)", lat: 42.3429, lng: -71.0926 },
  "02116": { town: "Boston (Back Bay)", lat: 42.3496, lng: -71.0764 },
  "02118": { town: "Boston (South End)", lat: 42.3383, lng: -71.0708 },
  "02119": { town: "Roxbury", lat: 42.3243, lng: -71.0850 },
  "02120": { town: "Mission Hill", lat: 42.3326, lng: -71.0960 },
  "02121": { town: "Dorchester", lat: 42.3061, lng: -71.0864 },
  "02122": { town: "Dorchester", lat: 42.2911, lng: -71.0453 },
  "02124": { town: "Dorchester", lat: 42.2856, lng: -71.0702 },
  "02125": { town: "Dorchester", lat: 42.3159, lng: -71.0590 },
  "02126": { town: "Mattapan", lat: 42.2737, lng: -71.0939 },
  "02127": { town: "South Boston", lat: 42.3348, lng: -71.0389 },
  "02128": { town: "East Boston", lat: 42.3646, lng: -71.0255 },
  "02129": { town: "Charlestown", lat: 42.3779, lng: -71.0626 },
  "02130": { town: "Jamaica Plain", lat: 42.3097, lng: -71.1150 },
  "02131": { town: "Roslindale", lat: 42.2838, lng: -71.1260 },
  "02132": { town: "West Roxbury", lat: 42.2804, lng: -71.1595 },
  "02134": { town: "Allston", lat: 42.3555, lng: -71.1326 },
  "02135": { town: "Brighton", lat: 42.3483, lng: -71.1580 },
  "02136": { town: "Hyde Park", lat: 42.2533, lng: -71.1261 },
  "02138": { town: "Cambridge (Harvard Sq)", lat: 42.3800, lng: -71.1340 },
  "02139": { town: "Cambridge (Central Sq)", lat: 42.3647, lng: -71.1042 },
  "02140": { town: "Cambridge (Porter Sq)", lat: 42.3918, lng: -71.1257 },
  "02141": { town: "Cambridge (East)", lat: 42.3703, lng: -71.0828 },
  "02142": { town: "Cambridge (Kendall)", lat: 42.3626, lng: -71.0832 },
  "02143": { town: "Somerville", lat: 42.3815, lng: -71.0977 },
  "02144": { town: "Somerville (Davis Sq)", lat: 42.3995, lng: -71.1218 },
  "02145": { town: "Somerville (Winter Hill)", lat: 42.3910, lng: -71.0897 },
  "02155": { town: "Medford", lat: 42.4234, lng: -71.1087 },
  "02445": { town: "Brookline", lat: 42.3318, lng: -71.1212 },
  "02446": { town: "Brookline", lat: 42.3434, lng: -71.1228 },
  "02458": { town: "Newton", lat: 42.3528, lng: -71.1876 },
  "02459": { town: "Newton Centre", lat: 42.3290, lng: -71.1927 },
  "02460": { town: "Newtonville", lat: 42.3517, lng: -71.2085 },
  "02472": { town: "Watertown", lat: 42.3709, lng: -71.1828 },
  "02474": { town: "Arlington", lat: 42.4205, lng: -71.1563 },
  "02476": { town: "Arlington Heights", lat: 42.4153, lng: -71.1754 },
  "02453": { town: "Waltham", lat: 42.3693, lng: -71.2379 },
  "02451": { town: "Waltham (North)", lat: 42.3982, lng: -71.2565 },
  "02169": { town: "Quincy", lat: 42.2490, lng: -71.0003 },
  "02170": { town: "Wollaston", lat: 42.2669, lng: -71.0186 },
  "02171": { town: "North Quincy", lat: 42.2853, lng: -71.0230 },
  "02148": { town: "Malden", lat: 42.4291, lng: -71.0603 },
  "02149": { town: "Everett", lat: 42.4058, lng: -71.0544 },
  "02150": { town: "Chelsea", lat: 42.3961, lng: -71.0325 },
  "02472-": { town: "Watertown", lat: 42.3709, lng: -71.1828 },
};

export const DEFAULT_CENTER: Point = { lat: 42.3601, lng: -71.0589 };

export function lookupZip(raw: string | null | undefined) {
  if (!raw) return null;
  // Accept messy input: "02139-1234", " 2139", "Cambridge 02139".
  const digits = raw.replace(/\D/g, "");
  const zip = digits.length === 4 ? "0" + digits : digits.slice(0, 5);
  const hit = ZIPS[zip];
  return hit ? { zip, ...hit } : null;
}

export function milesBetween(a: Point, b: Point) {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Towns used for SEO pages: /donate/[category]/[town]
export const TOWNS: { slug: string; name: string; center: Point }[] = [
  { slug: "boston", name: "Boston", center: { lat: 42.3601, lng: -71.0589 } },
  { slug: "cambridge", name: "Cambridge", center: { lat: 42.3736, lng: -71.1097 } },
  { slug: "somerville", name: "Somerville", center: { lat: 42.3876, lng: -71.0995 } },
  { slug: "brookline", name: "Brookline", center: { lat: 42.3318, lng: -71.1212 } },
  { slug: "quincy", name: "Quincy", center: { lat: 42.2529, lng: -71.0023 } },
  { slug: "newton", name: "Newton", center: { lat: 42.337, lng: -71.2092 } },
];
