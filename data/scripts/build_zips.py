"""Build web/src/data/zips.json: every ZIP within 35 miles of downtown Boston.

The site's ZIP box (and town-name lookup) reads this file, so anyone in the
service area gets a location even before we have places listed in their town.

Source: GeoNames US postal codes, https://download.geonames.org/export/zip/US.zip
(CC BY 4.0, credit GeoNames), plus the Census ZIP Code Tabulation Areas
gazetteer, https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2023_Gazetteer/2023_Gaz_zcta_national.zip
(public domain). ZIPs missing from the Census list are PO-box or single-building
ZIPs: they still work when typed, but are marked "po" so a town name never
resolves to one. Download and unzip both, then run:

    python3 data/scripts/build_zips.py path/to/US.txt path/to/2023_Gaz_zcta_national.txt

Hand-written entries in web/src/lib/places.ts (Boston neighborhoods like
"Cambridge (Central Sq)") still win over these names.
"""

import json
import math
import sys
from pathlib import Path

CENTER = (42.3601, -71.0589)  # Boston City Hall area, same as DEFAULT_CENTER
RADIUS_MILES = 35  # 30-mile service area plus a margin for edge towns
STATES = {"MA", "NH", "RI"}

OUT = Path(__file__).resolve().parents[2] / "web" / "src" / "data" / "zips.json"


def miles(a, b):
    r = 3958.8
    la1, lo1, la2, lo2 = map(math.radians, (*a, *b))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def main(src: str, zcta_src: str) -> None:
    zcta = {}
    for line in open(zcta_src, encoding="utf-8"):
        f = line.split("\t")
        if f[0].isdigit():
            zcta[f[0]] = (round(float(f[5]), 4), round(float(f[6]), 4))
    zips = {}
    for line in open(src, encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if len(f) < 11 or f[4] not in STATES or not f[9] or not f[10]:
            continue
        zip_code, town, state = f[1], f[2], f[4]
        # Census interior points sit inside the ZIP's land area; prefer them.
        lat, lng = zcta.get(zip_code) or (round(float(f[9]), 4), round(float(f[10]), 4))
        d = miles(CENTER, (lat, lng))
        if d > RADIUS_MILES:
            continue
        entry = {"town": town if state == "MA" else f"{town}, {state}", "lat": lat, "lng": lng, "mi": round(d, 1)}
        if zip_code not in zcta:
            entry["po"] = True
        zips[zip_code] = entry
    zips = dict(sorted(zips.items()))
    OUT.write_text(json.dumps(zips, indent=0, separators=(",", ":")) + "\n", encoding="utf-8")
    towns = {v["town"] for v in zips.values()}
    po = sum(1 for v in zips.values() if v.get("po"))
    print(f"wrote {len(zips)} ZIPs ({po} PO-box only) in {len(towns)} towns to {OUT}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
