"""Widen src/campus.json to the east without touching what it already has: python3 tools/widen_map.py FOLDER.

FOLDER holds the downloads of make_map.py (--download fetches them). A fresh map would scatter the guessed trees anew and
move every random detail of the campus with them, so only what lies in the new strip is added: ground, buildings, streets,
walks, areas, walls, shops, and under `east` its trees, which are planted last."""
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import make_map

def unpack(p):
    out, x, z = [], 0, 0
    for a, b in zip(p[::2], p[1::2]):
        x, z = x + a, z + b
        out.append((x, z))
    return out

def heights(d):
    out, h = [], 0
    for v in d['ground']:
        h += v
        out.append(h)
    return [out[i:i + d['nx']] for i in range(0, len(out), d['nx'])]

def widen(old, new):
    was = old['bounds'][2] * 10
    far = lambda p: max(x for x, _ in unpack(p))
    middle = lambda p: sum(x for x, _ in unpack(p)) / (len(p) / 2)
    # The old map kept buildings to 8 m from its edge and cut ways 40 m beyond it.
    old['buildings'] += [b for b in new['buildings'] if middle(b[2]) > was - 80]
    for kind, at in (('roads', 2), ('paths', 2), ('lines', 1)):
        have, out = {json.dumps(q[at]) for q in old[kind]}, []
        for way in new[kind]:
            if json.dumps(way[at]) in have or far(way[at]) <= was:
                continue
            # A way that used to end at or near the edge now runs on: it keeps its place in the list.
            points = set(unpack(way[at]))
            same = [i for i, q in enumerate(old[kind]) if len(points & set(unpack(q[at]))) > 1]
            if same:
                old[kind][same[0]] = way
                for i in reversed(same[1:]):
                    del old[kind][i]
            else:
                out.append(way)
        old[kind] += out
    have = {json.dumps(a[1]) for a in old['areas']}
    old['areas'] += [a for a in new['areas'] if json.dumps(a[1]) not in have and min(x for x, _ in unpack(a[1])) > was - 400]
    old['shops'] += [s for s in new['shops'] if s[2] > was - 40]
    old['east'] = {k: make_map.delta([(x / 10, z / 10) for x, z in unpack(new['points'][k]) if x > was - 80]) for k in 'ty'}
    rows, wide, edge = heights(old), heights(new), old['nx'] - 1
    flat = [h for a, b in zip(rows, wide) for h in a[:edge] + b[edge:]]
    old.update(bounds=list(new['bounds']), nx=new['nx'], ground=[a - b for a, b in zip(flat, [0] + flat[:-1])])
    return old

if __name__ == '__main__':
    out = Path(__file__).resolve().parent.parent / 'src' / 'campus.json'
    old, new = json.loads(out.read_text(encoding='utf-8')), make_map.build(Path(sys.argv[1]).resolve())
    assert old['bounds'][2] < new['bounds'][2] and old['nz'] == new['nz'], 'The map is as wide as that already'
    out.write_text(json.dumps(widen(old, new), separators=(',', ':'), ensure_ascii=False), encoding='utf-8')
