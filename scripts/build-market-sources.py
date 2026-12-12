"""Extract factual zone evidence for item IDs in the live Radar catalog.
python scripts/build-market-sources.py market-catalog.json market-preview.json item_sources.json quests.json > market-sources.json
"""
import json
import sys
from pathlib import Path

def load(name):
    return json.loads(Path(name).read_text(encoding='utf-8'))

def level(x):
    return type(x) is int and 1 <= x <= 100

catalog, preview, rows, quests = (load(n) for n in sys.argv[1:])
ids = {r[0] for r in catalog["rows"]} | {i["id"] for i in preview["items"]}
qmap = {q["id"]: q for q in quests}
starter = {
    'Elwynn Forest': 1, 'Dun Morogh': 1, 'Teldrassil': 1,
    'Durotar': 2, 'Mulgore': 2, 'Tirisfal Glades': 2,
}
found = {}
for row in rows:
    item_id, zone, kind = row['item_id'], row.get('zone'), row['kind']
    if item_id not in ids or not isinstance(zone, str) or not zone.strip():
        continue
    if kind == 'drop' and row.get('source_id', 0) > 0:
        low, high = row.get('min_level'), row.get('max_level')
        flag = str(row.get('extra', '')).lower()
        rare = int(any(word in flag for word in ('boss','elite','rare')))
        lo = high if rare and level(high) else low
        side = starter.get(zone, 3) if level(lo) and lo <= 10 else 3
        kind, repeatable = 'drop', int(not rare)
    elif kind == 'quest':
        q = qmap.get(row.get('source_id'))
        if not q or q.get('classes') or 'only' in str(row.get('extra', '')).lower():
            continue
        lo = max((x for x in (q.get('required_level'), q.get('quest_level')) if level(x)),default=None)
        side = {'Alliance':1,'Horde':2,'Both':3}.get(q.get('faction'),0)
        kind, repeatable, rare = 'quest', int(bool(q.get('repeatable'))), 0
    else:
        continue
    if not level(lo) or not side:
        continue
    # Geographic evidence, not drop odds or a verified farm for this realm.
    key = (item_id, zone, side, kind, repeatable, rare)
    found[key] = min(found.get(key, lo), lo)
out = {}
for (item_id,zone,side,kind,repeatable,rare),lo in sorted(found.items()):
    out.setdefault(item_id, []).append([zone,side,lo,kind,repeatable,rare])
json.dump({'schema':1,'sources':out},sys.stdout,ensure_ascii=False,separators=(',',':'))
print()
