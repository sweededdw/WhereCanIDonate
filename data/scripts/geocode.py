#!/usr/bin/env python3
"""Look up coordinates for every street address in data/organizations.json
with the free U.S. Census batch geocoder, and cache them in data/geocode-cache.json.
Only organization addresses are sent. Addresses are assumed to be in Massachusetts;
anything else simply fails to match and is treated as a mail-in / regional listing.

Run from the repo root:  python3 data/scripts/geocode.py
"""
import csv, io, json, re, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "geocode-cache.json"
URL = "https://geocoding.geo.census.gov/geocoder/locations/addressbatch"


def key(street, city, zip_):
    return "|".join((x or "").strip().lower() for x in (street, city, zip_))


def clean_street(s):
    s = re.sub(r"\(.*?\)", "", s)                      # "(rear entrance)"
    s = re.split(r",|;| - |\bSuite\b|\bSte\b|\bUnit\b|\b\d+(st|nd|rd|th) Fl", s, flags=re.I)[0]
    return s.strip()


def main():
    orgs = json.loads((ROOT / "organizations.json").read_text())
    cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    todo = {}
    for o in orgs:
        for l in o["locations"]:
            street, city = l.get("street_address"), l.get("city")
            if l.get("lat") and l.get("lng"):
                continue  # the source already published coordinates
            if not street or not city or not re.match(r"\s*\d", street):
                continue
            k = key(street, city, l.get("zip"))
            if k not in cache:
                todo[k] = (clean_street(street), city.split("(")[0].strip(), (l.get("zip") or "")[:5])
    print(f"{len(todo)} addresses to look up, {len(cache)} cached")
    items = list(todo.items())
    for start in range(0, len(items), 500):
        chunk = items[start:start + 500]
        buf = io.StringIO()
        w = csv.writer(buf)
        for i, (k, (street, city, zip_)) in enumerate(chunk):
            w.writerow([i, street, city, "MA", zip_])
        with tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False) as f:
            f.write(buf.getvalue())
        out = subprocess.run(
            ["curl", "-s", "-m", "300", "--form", f"addressFile=@{f.name}",
             "--form-string", "benchmark=Public_AR_Current", URL],
            capture_output=True, text=True).stdout
        matched = 0
        for row in csv.reader(io.StringIO(out)):
            if len(row) < 3 or not row[0].strip().isdigit():
                continue
            k = chunk[int(row[0])][0]
            if row[2] == "Match" and len(row) > 5 and "," in row[5]:
                lng, lat = row[5].split(",")
                cache[k] = {"lat": round(float(lat), 5), "lng": round(float(lng), 5),
                            "matched": row[4], "exact": row[3] == "Exact"}
                matched += 1
            else:
                cache[k] = None
        print(f"  batch {start // 500 + 1}: {matched} of {len(chunk)} matched")
        CACHE.write_text(json.dumps(cache, indent=1, sort_keys=True) + "\n")
    ok = sum(1 for v in cache.values() if v)
    print(f"cache: {ok} matched, {len(cache) - ok} unmatched")


if __name__ == "__main__":
    main()
