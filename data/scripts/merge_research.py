#!/usr/bin/env python3
"""Merge the per-category research files in data/research/ into one
de-duplicated list of organizations: data/organizations.json.

Run from the repo root:  python3 data/scripts/merge_research.py
"""
import json, re, sys
from collections import OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESEARCH = ROOT / "research"
OUT = ROOT / "organizations.json"
ROUTING_OUT = ROOT / "item-routing.json"
CHECKED = "2026-12-22"  # the day every page was read

# Order decides which slice's mission/contact wins when an org appears in several.
SLICES = ["clothing-adult", "kids-baby", "books", "food", "furniture-household",
          "specialty", "technology", "long-tail", "urgent-gaps", "bins",
          # The ring 10-30 miles out (added 2026-12-22): operator bin locators, then town-by-town research.
          "bins-ring", "ring-west", "ring-northwest", "ring-northshore", "ring-south", "ring-chains"]

# Same organization recorded under different names -> one canonical name.
CANON = {
    "Animal Rescue League of Boston - pet food pantry / Keep Pets S.A.F.E.": "Animal Rescue League of Boston",
    "Big Brother Big Sister Foundation (furniture rule)": "Big Brother Big Sister Foundation",
    "Boomerangs (AIDS Action / Fenway Health thrift stores)": "Boomerangs (Fenway Health / AIDS Action)",
    "Boston Children's Hospital - Child Life Services": "Boston Children's Hospital Child Life Services",
    "Boston Health Care for the Homeless Program (BHCHP)": "Boston Health Care for the Homeless Program",
    "Boston Music Project (instrument donations; pianos)": "Boston Music Project",
    "Buy Nothing / Everything Is Free groups (neighborhood gifting)": "Buy Nothing Project",
    "Give-away networks (Buy Nothing groups, Facebook Marketplace, Craigslist free)": "Buy Nothing Project",
    "Freecycle and Buy Nothing groups (neighbor-to-neighbor giving)": "The Freecycle Network",
    "Catholic Charities Boston - Yawkey Center food pantry (Dorchester)": "Catholic Charities Boston",
    "City of Cambridge DPW Recycling Center": "City of Cambridge Recycling Center",
    "City of Newton Resource Recovery Center (Swap Shop, Book Shed, Latex Paint Exchange)": "City of Newton Resource Recovery Center",
    "City of Boston mattress recycling pickup": "City of Boston Public Works - mattress, appliance and furniture disposal",
    "City of Boston Zero Waste Days (electronics drop-off)": "City of Boston Zero Waste Day drop-offs",
    "City of Boston Zero Waste Day drop-offs (household hazardous waste)": "City of Boston Zero Waste Day drop-offs",
    "City of Somerville DPW - mattress, white goods and bulk disposal": "City of Somerville DPW drop-offs and disposal",
    "City of Somerville DPW drop-offs (hazardous waste days, tires, e-waste, white goods, mattresses, Christmas trees)": "City of Somerville DPW drop-offs and disposal",
    "City of Somerville Electronic Waste Recycling Program (DPW Yard)": "City of Somerville DPW drop-offs and disposal",
    "Coats for Kids & Families (Anton's Cleaners / Caring Partners)": "Coats for Kids & Families (Caring Partners, Inc. / Anton's Cleaners)",
    "Cradles to Crayons (Boston / The Giving Factory)": "Cradles to Crayons",
    "Cradles to Crayons Massachusetts (Boston)": "Cradles to Crayons",
    "Epilepsy Foundation New England (Donation Center)": "Epilepsy Foundation New England Donation Center",
    "FamilyAid (FamilyAid Boston)": "FamilyAid",
    "Heading Home (Up & Out program)": "Heading Home",
    "Household Goods, Inc.": "Household Goods",
    "I Support the Girls (national; no Massachusetts affiliate listed)": "I Support the Girls",
    "Interfaith Social Services (Bureau Drawer Thrift Shop and Halloween Costume Drive)": "Interfaith Social Services (Quincy)",
    "Interfaith Social Services (Quincy) Food Pantry": "Interfaith Social Services (Quincy)",
    "Mass Teacher Resources (MTR Free Store)": "Mass Teacher Resources",
    "Mass Teacher Resources (MTR Teacher Free Store)": "Mass Teacher Resources",
    "Massachusetts Coalition for the Homeless - A Bed for Every Child": "Massachusetts Coalition for the Homeless",
    "More Than Words (Boomerangs by More Than Words)": "More Than Words",
    "More Than Words (Boomerangs thrift stores)": "More Than Words",
    "More Than Words (including Boomerangs by More Than Words)": "More Than Words",
    "Morgan Memorial Goodwill Industries (furniture rules)": "Morgan Memorial Goodwill Industries",
    "Morgan Memorial Goodwill Industries (stores and donation centers)": "Morgan Memorial Goodwill Industries",
    "MSPCA-Angell (Boston Adoption Center) - pet food": "MSPCA-Angell (Boston Adoption Center)",
    "REquipment (MassMATCH durable medical equipment and assistive technology reuse)": "REquipment",
    "REquipment DME & AT Reuse Program (REquipment, Inc.)": "REquipment",
    "Room to Grow (Boston)": "Room to Grow Boston",
    "The Salvation Army (Boston Adult Rehabilitation Center family stores)": "The Salvation Army",
    "The Salvation Army (Family Stores / donation pickup)": "The Salvation Army",
    "The Salvation Army (furniture rules and pickup)": "The Salvation Army",
    "Savers (TVI, Inc.)": "Savers",
    "Savers / GreenDrop": "Savers",
    "Savers West Roxbury Community Donation Center": "Savers",
    "Hospital Equipment Loan Program (SMD-HELP / FreemasonsHELP)": "SMD-HELP (Masonic Hospital Equipment Loan Program)",
    "SMD-HELP (Masonic Hospital Equipment Loan Program), Woburn": "SMD-HELP (Masonic Hospital Equipment Loan Program)",
    "Solutions at Work - Children's Clothing Exchange": "Solutions at Work",
    "Town of Arlington Swap Shed (Reuse & Recycling Center)": "Town of Arlington Reuse & Recycling Center",
    "UTEC Mattress Recycling (City of Cambridge contractor)": "UTEC Mattress Recycling",
    "Welcome Home (home goods pantry)": "Welcome Home",
    "Wonderfund of Massachusetts": "Wonderfund",
    "Y2Y Harvard Square (Y2Y Network)": "Y2Y Harvard Square",
    "The Greater Boston Food Bank (GBFB)": "The Greater Boston Food Bank",
    "City of Boston Public Works - Clothing and Textiles drop-off bins (Zero Waste Boston)": "City of Boston textile recycling program",
    "Second Chances, Inc.": "Second Chances",
    "Big Brother Big Sister Foundation (BBBSF)": "Big Brother Big Sister Foundation",
    "Epilepsy Foundation New England Donation Center (EFNE)": "Epilepsy Foundation New England Donation Center",
    "Savers (TVI, Inc.) Community Donation Centers / GreenDrop": "Savers",
    "Cradles to Crayons (Boston / Massachusetts)": "Cradles to Crayons",
    "Morgan Memorial Goodwill Industries (Goodwill Boston)": "Morgan Memorial Goodwill Industries",
    "The Salvation Army - Boston Adult Rehabilitation Center (ARC) family stores": "The Salvation Army",
    "Society of St. Vincent de Paul Council of Boston": "Society of St. Vincent de Paul, Council of Boston",
    "Project SOUP (Somerville Homeless Coalition)": "Project SOUP",
}

# Where the per-category statuses disagree and the automatic rule picks wrong.
STATUS_OVERRIDE = {
    # Its furniture bank closed in 2021, but it still takes new bedding by arrangement.
    "Massachusetts Coalition for the Homeless": "active",
}

CORE = ["org_name", "org_type", "mission", "website", "donation_page_url", "phone", "email",
        "locations", "accepts", "does_not_accept", "condition_required", "methods", "status",
        "source_urls", "verified"]
QUALITY = {"any": 0, "working": 1, "gently_used": 1, "like_new": 2, "new": 3}


def slugify(s):
    s = re.sub(r"\(.*?\)", "", s).lower().replace("&", "and")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def as_list(v):
    if v is None or v == "":
        return []
    return v if isinstance(v, list) else [v]


def add_unique(dst, items):
    seen = {str(x).strip().lower() for x in dst}
    for x in items:
        if x is None or str(x).strip() == "":
            continue
        k = str(x).strip().lower()
        if k not in seen:
            seen.add(k)
            dst.append(x.strip() if isinstance(x, str) else x)


def loc_key(l):
    addr = (l.get("street_address") or "").lower()
    addr = re.sub(r"\b(street)\b", "st", addr)
    addr = re.sub(r"\b(avenue)\b", "ave", addr)
    addr = re.sub(r"\b(road)\b", "rd", addr)
    addr = re.sub(r"[^a-z0-9]+", "", addr)
    city = re.sub(r"[^a-z]+", "", (l.get("city") or "").lower())
    return (addr, city) if addr else ("name:" + re.sub(r"[^a-z0-9]+", "", (l.get("name") or "").lower()), city)


def load():
    for name in SLICES:
        p = RESEARCH / f"{name}.json"
        if not p.exists():
            continue
        data = json.loads(p.read_text())
        records = data["records"] if isinstance(data, dict) else data
        for r in records:
            yield name, r


def main():
    orgs = OrderedDict()
    for slice_name, r in load():
        name = CANON.get(r["org_name"], r["org_name"])
        o = orgs.get(name)
        if o is None:
            o = orgs[name] = {
                "id": slugify(name), "name": name, "org_type": None, "mission": None,
                "website": None, "donation_page_url": None, "phone": None, "email": None,
                "status": None, "verified": False, "last_checked": CHECKED,
                "accepts": [], "does_not_accept": [], "condition_required": None,
                "methods": [], "locations": [], "urgent_now": [], "gift_cards_wanted": [],
                "wishlist_url": None, "who_can_donate": None, "fees": [], "pickup_details": [],
                "seasonal": [], "notes": [], "other_phones": [], "other_emails": [],
                "source_urls": [], "slices": [], "routes": [], "_status": [], "_cond": [],
            }
        o["slices"].append(slice_name)
        # What happens to the goods: given to people, resold, swapped, or recycled.
        add_unique(o["routes"], [r.get("route") or ("bin_or_textile_program" if slice_name == "bins" else "donation")])
        better = r.get("verified") and not o["verified"]  # a verified record outranks an unverified one
        for k in ["org_type", "mission", "website", "donation_page_url", "wishlist_url", "who_can_donate"]:
            if r.get(k) and (not o[k] or better):
                o[k] = r[k]
        for k, other in [("phone", "other_phones"), ("email", "other_emails")]:
            v = r.get(k)
            if not v:
                continue
            if not o[k]:
                o[k] = v
            elif v.strip().lower() != o[k].strip().lower():
                add_unique(o[other], [v])
        o["verified"] = o["verified"] or bool(r.get("verified"))
        o["_status"].append((slice_name, r.get("status") or "unclear", bool(r.get("verified"))))
        o["_cond"] += [c for c in as_list(r.get("condition_required")) if c]
        add_unique(o["accepts"], as_list(r.get("accepts")))
        add_unique(o["does_not_accept"], as_list(r.get("does_not_accept")))
        add_unique(o["methods"], as_list(r.get("methods")))
        add_unique(o["urgent_now"], as_list(r.get("urgent_now")) + as_list(r.get("most_needed")))
        add_unique(o["gift_cards_wanted"], as_list(r.get("gift_cards_wanted")))
        add_unique(o["fees"], as_list(r.get("fees")))
        add_unique(o["pickup_details"], as_list(r.get("pickup_details")))
        add_unique(o["seasonal"], as_list(r.get("seasonal_window")) + as_list(r.get("seasonal_or_urgent_needs")))
        for k in ["notes", "conflicts_or_changes", "restrictions", "quantity_limits",
                  "device_requirements", "data_wiping", "minimum_quantity", "beneficiary",
                  "operator", "location_count_note", "verification_notes", "contact_notes"]:
            for v in as_list(r.get(k)):
                if isinstance(v, str) and v.strip():
                    label = "" if k in ("notes", "conflicts_or_changes") else k.replace("_", " ") + ": "
                    add_unique(o["notes"], [label + v.strip()])
        if r.get("tax_receipt") not in (None, ""):
            add_unique(o["notes"], [f"tax receipt: {r['tax_receipt']}"])
        for k in ["bin_locator_url", "locator_data_format"]:
            if r.get(k):
                o[k] = r[k]
        add_unique(o["source_urls"], as_list(r.get("source_urls")))
        known = {loc_key(l): l for l in o["locations"]}
        for l in as_list(r.get("locations")):
            if not isinstance(l, dict):
                continue
            hours = l.get("donation_hours") or l.get("access_hours")
            l = {"name": l.get("name"), "street_address": l.get("street_address"), "city": l.get("city"),
                 "zip": l.get("zip"), "location_type": l.get("location_type"),
                 "donation_hours": hours, "notes": l.get("notes"),
                 "lat": l.get("lat"), "lng": l.get("lng")}
            k = loc_key(l)
            if k in known:
                for f, v in l.items():
                    if v and not known[k].get(f):
                        known[k][f] = v
                # a bin at an address that was listed as something vaguer is a bin
                if l["location_type"] == "bin":
                    known[k]["location_type"] = "bin"
            else:
                known[k] = l
                o["locations"].append(l)

    conflicts = []
    for o in orgs.values():
        st = o.pop("_status")
        values = {s for _, s, _ in st}
        norm = lambda s: "paused" if s.startswith("paused") else s
        values = {norm(s) for s in values}
        if "closed" in values:
            o["status"] = "closed"
        elif "active" in values:
            o["status"] = "active"
        elif "paused" in values:
            o["status"] = "paused"
        else:
            o["status"] = "unclear"
        o["status"] = STATUS_OVERRIDE.get(o["name"], o["status"])
        if len(values) > 1:
            detail = ", ".join(f"{s}: {v}" for s, v, _ in st)
            o["notes"].append(f"Status differs by category researched ({detail}).")
            conflicts.append(f"{o['name']}: {detail} -> {o['status']}")
        cond = o.pop("_cond")
        o["condition_required"] = max(cond, key=lambda c: QUALITY.get(c, 1)) if cond else None
        if len(set(cond)) > 1:
            o["notes"].append("Condition rules vary by item: " + ", ".join(sorted(set(cond))) + ".")
        for k in ["other_phones", "other_emails", "urgent_now", "gift_cards_wanted", "fees",
                  "pickup_details", "seasonal"]:
            if not o[k]:
                del o[k]
        for k in ["wishlist_url", "who_can_donate"]:
            if not o[k]:
                del o[k]

    ids = {}
    for o in orgs.values():
        base, n = o["id"], 2
        while o["id"] in ids:
            o["id"] = f"{base}-{n}"; n += 1
        ids[o["id"]] = True

    out = sorted(orgs.values(), key=lambda o: re.sub(r"^the ", "", o["name"].lower()))
    OUT.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")

    routing = {}
    for name in ["technology", "long-tail"]:
        p = RESEARCH / f"{name}.json"
        if p.exists():
            data = json.loads(p.read_text())
            for item, route in (data.get("item_routing") or {}).items():
                if not isinstance(route, dict):  # e.g. the string "no_confirmed_option"
                    routing[item] = {"note": route}
                    continue
                routing[item] = {k: ([CANON.get(x, x) for x in v] if isinstance(v, list) else v)
                                 for k, v in route.items()}
    ROUTING_OUT.write_text(json.dumps(routing, indent=1, ensure_ascii=False) + "\n")

    nloc = sum(len(o["locations"]) for o in out)
    by = lambda k: {v: sum(1 for o in out if o[k] == v) for v in sorted({o[k] for o in out}, key=str)}
    print(f"{len(out)} organizations, {nloc} locations -> {OUT.relative_to(ROOT.parent)}")
    print("verified:", sum(o["verified"] for o in out), "| status:", by("status"))
    print(f"{len(routing)} item routes -> {ROUTING_OUT.relative_to(ROOT.parent)}")
    if "-v" in sys.argv:
        print("\nStatus differences:\n" + "\n".join(conflicts))


if __name__ == "__main__":
    main()
