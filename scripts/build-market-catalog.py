"""Build compact, factual item metadata, not an auction feed.
Usage: python scripts/build-market-catalog.py scan.json items.json item_sources.json quests.json meta.json > market-catalog.json
The scan JSON is the sanitized SQLite exporter output. Catalog downloads are described in the project docs.
"""
import json
import sys
from pathlib import Path

def read(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))

def valid_level(n):
    return type(n) is int and 1 <= n <= 100

def main(args):
    scan, items, sources, quests, meta = (read(p) for p in args)
    market_ids = {k: {r[0] for r in v["quotes"]} for k, v in scan["markets"].items()}
    ids = set.union(*market_ids.values())
    q_index = {q["id"]: q for q in quests}
    loot, starter_zones = {}, {}
    starter_faction = {
        'Elwynn Forest': 'alliance', 'Dun Morogh': 'alliance', 'Teldrassil': 'alliance',
        'Durotar': 'horde', 'Mulgore': 'horde', 'Tirisfal Glades': 'horde',
    }
    for row in sources:
        iid = row["item_id"]
        if iid not in ids:
            continue
        k = row["kind"]
        sides = ("alliance", "horde")
        if k == "drop" and row.get("source_id", 0) > 0:
            # Estimate opportunity context from a creature, not required equipment level.
            lvl = row.get("min_level")
            extra = str(row.get("extra", "")).lower()
            highest = row.get("max_level")
            if ("boss" in extra or "elite" in extra) and valid_level(highest):
                lvl = highest
        elif k == "quest":
            q = q_index.get(row.get("source_id"))
            if not q or q.get("classes") or "only" in str(row.get("extra", "")).lower():
                continue
            req, target = q.get("required_level"), q.get("quest_level")
            lvl = max((n for n in (req, target) if valid_level(n)), default=None)
            f = q.get("faction", "").lower()
            if f != "both":
                sides = (f,) if f in sides else ()
        else:
            # Unknown container/object context, a vendor purchase and an unverified recipe
            # cannot be treated as loot at zero cost.
            continue
        zone = row.get('zone')
        if valid_level(lvl):
            for side in sides:
                if k == 'drop' and lvl <= 10 and starter_faction.get(zone, side) != side:
                    continue
                if iid not in market_ids[side]:
                    continue
                key = (iid, side)
                loot[key] = min(loot.get(key, lvl), lvl)
                if lvl <= 5 and isinstance(zone, str) and zone.strip():
                    levels = starter_zones.setdefault(iid, {}).setdefault(side, {})
                    levels[zone] = min(levels.get(zone, lvl), lvl)

    rows = []
    for i in items:
        iid, name, vendor = i["id"], i.get("name"), i.get("sell_price_copper")
        if (iid not in ids or i.get("estimated") != 0 or i.get("hidden") != 0 or
            i.get("bonding") not in (None, "", "Binds when equipped", "Binds when used") or
            not isinstance(name, str) or not name.strip() or type(vendor) is not int or vendor <= 0):
            continue
        a, h = (loot.get((iid, side)) for side in ("alliance", "horde"))
        if a is not None or h is not None:
            rows.append([iid, name, vendor, a, h, starter_zones[iid]] if iid in starter_zones else [iid, name, vendor, a, h])
    rows.sort()
    result = {
        "schema": 1, "clientBuild": meta.get("client_build"), "generatedAt": meta.get("generated_utc"),
        "source": "https://gblaku.github.io/wow-forever-kb/", "rows": rows,
    }
    json.dump(result, sys.stdout, separators=(",", ":"), ensure_ascii=False)
    print()

if __name__ == "__main__":
    if len(sys.argv) != 6:
        raise SystemExit(__doc__)
    main(sys.argv[1:])
