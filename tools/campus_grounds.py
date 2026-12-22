"""Print the outlines of Brown's grounds for `grounds` in src/atlas.js, from the files that make_map.py downloads.

    python3 -I tools/campus_grounds.py FOLDER

Map data © OpenStreetMap contributors, under the Open Database License 1.0 (openstreetmap.org/copyright). The grounds are
relation 13816239, "Brown University", simplified to 1.2 m. Its parts outside the game's map are left out."""
import glob, importlib.util, json, sys
import xml.etree.ElementTree as ET
from pathlib import Path

spec = importlib.util.spec_from_file_location('make_map', Path(__file__).with_name('make_map.py'))
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
nodes, ways, members = {}, {}, []
for f in sorted(glob.glob(str(Path(sys.argv[1]) / 'osm*.xml'))):
    for e in ET.parse(f).getroot():
        if e.tag == 'node':
            nodes[e.get('id')] = m.local(float(e.get('lat')), float(e.get('lon')))
        elif e.tag == 'way':
            ways[e.get('id')] = [n.get('ref') for n in e.findall('nd')]
        elif e.tag == 'relation' and e.get('id') == '13816239':
            members = [(q.get('ref'), q.get('role')) for q in e.findall('member') if q.get('type') == 'way']
rings = {'outer': [], 'inner': []}
for role, out in rings.items():
    parts = [list(ways[r]) for r, q in members if q == role and r in ways]
    while parts:
        r, grown = parts.pop(), True
        while r[0] != r[-1] and grown:
            grown = False
            for s in parts:
                if s[0] == r[-1]: r = r + s[1:]
                elif s[-1] == r[-1]: r = r + s[::-1][1:]
                else: continue
                parts.remove(s)
                grown = True
                break
        p = [nodes[i] for i in r if i in nodes]
        if r[0] == r[-1] and any(m.inside(q) for q in p):
            out.append(m.delta(m.ring(p, 1.2)))
print(json.dumps([rings['outer'], rings['inner']], separators=(',', ':')))
