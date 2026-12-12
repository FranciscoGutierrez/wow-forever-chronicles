"""Join the Forever Item table to the verified WoWDev listfile without copying images.
python scripts/build-wow-icon-map.py market-catalog.json market-preview.json Item.csv verified-listfile.csv ItemSparse.csv > wow-icon-map.json
"""
import csv
import json
import re
import sys
from pathlib import Path, PurePosixPath

def read(p):
    return json.loads(Path(p).read_text(encoding='utf-8'))

catalog,preview,items_file,listfile,quality=sys.argv[1:]
ids={r[0] for r in read(catalog)['rows']}|{i['id'] for i in read(preview)['items']}
with open(items_file, encoding='utf-8-sig',newline='') as f:
    files={int(r['ID']):int(r['IconFileDataID']) for r in csv.DictReader(f) if int(r['ID']) in ids and r['IconFileDataID'].isdigit()}
looking=set(files.values())
names={}
with open(listfile,encoding='utf-8-sig') as f:
    for ln in f:
        a,sep,b=ln.strip().partition(';')
        if not sep or not a.isdecimal() or int(a) not in looking:
            continue
        b=b.replace('\\','/').lower()
        if not b.startswith('interface/icons/'):
            continue
        name=PurePosixPath(b).stem
        if re.fullmatch('[a-z0-9_]+',name):
            names[int(a)]=name
def number(v):
    return int(v) if v and v.isdecimal() else None
with open(quality, encoding='utf-8-sig',newline='') as f:
    sparse={int(r['ID']):[number(r.get('OverallQualityID')),number(r.get('Stackable'))] for r in csv.DictReader(f) if int(r['ID']) in ids}
actual={k:[names[v],*sparse.get(k,[None,None])] for k,v in sorted(files.items()) if v in names}
known={6889:['inv_egg_01',1],2672:['inv_misc_food_14',1],769:['inv_misc_food_14',1],6291:['inv_misc_fish_08',1],
       6289:['inv_misc_fish_32',1],10938:['inv_enchant_essencemagicsmall',2],10940:['inv_enchant_duststrange',1],2589:['inv_fabric_linen_01',1]}
for k,v in known.items():
    if k in ids:
        actual.setdefault(k,v)
prof={'Tailoring':'trade_tailoring','Enchanting':'trade_engraving','Skinning':'inv_misc_pelt_wolf_01',
      'Mining':'trade_mining','Herbalism':'spell_nature_naturetouchgrow','Engineering':'trade_engineering','Fishing':'trade_fishing'}
json.dump({'build':'1.60.1.71346','items':actual,'professions':prof},sys.stdout,separators=(',',':'))
print()
