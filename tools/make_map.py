"""Build src/campus.json, the true-scale map of College Hill, from OpenStreetMap extracts and elevation tiles.

    python3 -I tools/make_map.py FOLDER            build from files already in FOLDER
    python3 -I tools/make_map.py FOLDER --download fetch them first (about 32 MB)

Map data © OpenStreetMap contributors, under the Open Database License 1.0 (openstreetmap.org/copyright).
Elevation: Mapzen Terrain Tiles on AWS, from USGS 3DEP. Needs Pillow. The game itself needs neither this script nor
a network connection.

The local frame is in metres: x runs along College Street towards Thayer, z away from Waterman Street. It is turned
5.4 degrees from true east, so the campus grid lies along the axes. (0, 0) is on the Main Green."""
import collections, glob, json, math, random, re, subprocess, sys
import xml.etree.ElementTree as ET
from pathlib import Path

LAT0, LON0, TURN = 41.826235, -71.403215, math.radians(5.4)
SHIFT = (3, -5)                              # Puts University Hall's and Sayles Hall's doors on z = 0.
BOUNDS = W, N, E, S = -760, -1470, 930, 640  # Metres.
CELL = 10                                    # Ground heights every ten metres.
BOX = -71.4125, 41.8200, -71.3895, 41.8405
MX, MZ = 111320 * math.cos(math.radians(LAT0)), 111070
C, SN = math.cos(TURN), math.sin(TURN)
ZOOM = 15

def local(lat, lon):
    x, z = (lon - LON0) * MX, -(lat - LAT0) * MZ
    return x * C - z * SN + SHIFT[0], x * SN + z * C + SHIFT[1]

def geo(x, z):
    x, z = x - SHIFT[0], z - SHIFT[1]
    return LAT0 - (-x * SN + z * C) / MZ, LON0 + (x * C + z * SN) / MX

def download(folder):
    jobs, (w, s, e, n) = [], BOX
    for i in range(3):
        for j in range(3):
            box = [w + (e - w) * i / 3, s + (n - s) * j / 3, w + (e - w) * (i + 1) / 3, s + (n - s) * (j + 1) / 3]
            jobs.append((f'osm{i}{j}.xml', 'https://api.openstreetmap.org/api/0.6/map?bbox=' + ','.join('%.5f' % v for v in box)))
    k = 2 ** ZOOM
    col = lambda lon: int((lon + 180) / 360 * k)
    row = lambda lat: int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * k)
    for x in range(col(w), col(e) + 1):
        for y in range(row(n), row(s) + 1):
            jobs.append((f'el-{x}-{y}.png', f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{ZOOM}/{x}/{y}.png'))
    for name, url in jobs:
        subprocess.run(['curl', '-sSf', '-m', '60', '--retry', '2', '-A', 'campus-map-builder/1.0', '-o', str(folder / name), url], check=True)

# ---------- Geometry
def simplify(p, tol, keep=()):
    """Douglas-Peucker. Points whose index is in `keep` stay."""
    marks = sorted({0, len(p) - 1, *keep})
    kept = set(marks)
    todo = list(zip(marks, marks[1:]))
    while todo:
        a, b = todo.pop()
        (x, z), (X, Z) = p[a], p[b]
        length, best, at = math.hypot(X - x, Z - z), 0, 0
        for i in range(a + 1, b):
            u, v = p[i]
            d = abs((X - x) * (z - v) - (x - u) * (Z - z)) / length if length > 1e-6 else math.dist(p[i], p[a])
            if d > best:
                best, at = d, i
        if best > tol:
            kept.add(at)
            todo += [(a, at), (at, b)]
    return [p[i] for i in sorted(kept)]

def ring(p, tol):
    p = p[:-1] if p[0] == p[-1] else p
    if len(p) < 4:
        return p
    far = max(range(len(p)), key=lambda i: math.dist(p[0], p[i]))
    return simplify(p[:far + 1], tol)[:-1] + simplify(p[far:] + [p[0]], tol)[:-1]

def area(p):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2

def centre(p):
    return sum(a for a, _ in p) / len(p), sum(b for _, b in p) / len(p)

def contains(p, x, z):
    odd = False
    for (a, b), (c, d) in zip(p, p[1:] + p[:1]):
        if (b > z) != (d > z) and x < (c - a) * (z - b) / (d - b) + a:
            odd = not odd
    return odd

def gap(x, z, a, b):
    """Distance from a point to a segment."""
    dx, dz = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz or 1)))
    return math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)

number = lambda s: float(re.match(r'[\d.]+', s).group()) if s and re.match(r'\d', s) else None
inside = lambda p, m=0: W - m <= p[0] <= E + m and N - m <= p[1] <= S + m
flat = lambda p: [round(v * 10) for q in p for v in q]

def delta(p):
    """Decimetres, each point relative to the one before."""
    out, a, b = [], 0, 0
    for x, z in p:
        x, z = round(x * 10), round(z * 10)
        out += [x - a, z - b]
        a, b = x, z
    return out

# Buildings whose footprint has no name of its own on OpenStreetMap, or one that has moved: a point inside each, and
# what it is called. From Brown's public list of buildings and the College Hill register of historic places.
NAMED = [
    (-420, 504, '200 Dyer Street'), (-178, 101, '25 George Street'), (-278, 87, 'Stephen Hopkins House'), (249, 154, '135 Thayer Street'),
    (294, 253, '59 Charlesfield Street'), (-20, 160, '20 Benevolent Street'), (440, 288, '108-110 Charlesfield Street'), (-5, 162, 'Stonewall House'),
    (42, 345, 'Thomas P. Ives House'), (71, 421, 'Corliss-Carrington House'), (124, 297, '38 Charlesfield Street'),
    (321, 160, '74-80 Benevolent Street'), (364, 162, '84 Benevolent Street'), (380, 162, '86 Benevolent Street'), (361, 214, '281-283 Brook Street'),
    (363, 251, '71-73 Charlesfield Street'), (353, 199, '287 Brook Street'), (352, 186, '291 Brook Street'), (327, 188, '83-85 Benevolent Street'),
    (294, -472, '251 Bowen Street'), (294, -177, '195 Angell Street'), (274, -475, '247 Bowen Street'), (269, -426, '154 Cushing Street'),
    (295, -425, '166 Cushing Street'), (317, -423, '456 Brook Street'), (85, -171, '129 Angell Street'), (-2, -133, '68½ Brown Street'),
    (73, -173, '127 Angell Street'), (-38, -113, '70 Waterman Street'), (-23, -113, 'Edward Dexter House'), (398, -84, '125-127 Waterman Street'),
    (248, -462, '315 Thayer Street'), (-70, -146, '8 Fones Alley'), (217, -342, '272 Thayer Street'), (379, -439, '172 Cushing Street'),
    (470, -349, 'Swearer Center'), (301, -270, '257 Thayer Street'), (461, -64, '137 Waterman Street'), (442, -89, '133 Waterman Street'),
    (431, -85, '131 Waterman Street'), (418, -88, '129 Waterman Street'), (51, -410, '84-86 Cushing Street'), (184, -172, '165 Angell Street'),
    (-88, -206, '51 Prospect Street'), (250, -452, '307 Thayer Street'), (180, -280, '205 Meeting Street'), (504, 326, '125 Hope Street'),
    (762, -468, 'Murray Stadium'), (802, -264, 'Brown Softball Field')]
# Buildings with a hand-made model in the game: the footprint here is left out.
MODELS = {'University Hall', 'Sayles Hall', 'Manning Hall', 'Slater Hall', 'Hope College', 'Rhode Island Hall',
          'John Carter Brown Library', 'Salomon Center for Teaching', "Stephen Robert '62 Campus Center",
          'John Hay Library', 'John D. Rockefeller Jr. Library', 'Lindemann Performing Arts Center', 'Sciences Library',
          'Carrie Tower', 'First Baptist Church in America', 'Sharpe Refectory', 'Ladd Observatory',
          'Soldiers Memorial Gate'}
KINDS = dict(house='h', detached='h', residential='h', semidetached_house='h', terrace='h', apartments='a', garage='g',
             garages='g', shed='g', carport='g', roof='r', church='c', chapel='c', university='u', dormitory='u',
             college='u', school='u', retail='s', commercial='s', office='o', hotel='o', parking='p', industrial='o')
WIDTHS = dict(motorway=14, trunk=13, primary=11, secondary=10, tertiary=9, residential=7.4, unclassified=7.4,
              service=4.2, busway=7, living_street=6, motorway_link=7, trunk_link=7, primary_link=7, secondary_link=7)
AREAS = {('landuse', 'grass'): 'g', ('leisure', 'park'): 'g', ('leisure', 'garden'): 'g', ('landuse', 'recreation_ground'): 'g',
         ('landuse', 'cemetery'): 'g', ('leisure', 'pitch'): 'p', ('leisure', 'track'): 't', ('amenity', 'parking'): 'k',
         ('natural', 'water'): 'w', ('natural', 'wood'): 'f', ('landuse', 'forest'): 'f', ('leisure', 'swimming_pool'): 'w',
         ('leisure', 'playground'): 'g', ('landuse', 'flowerbed'): 'b', ('natural', 'scrub'): 'b'}
POINTS = (('natural', 'tree', 't'), ('amenity', 'bench', 'b'), ('highway', 'street_lamp', 'l'), ('emergency', 'fire_hydrant', 'h'),
          ('emergency', 'phone', 'e'), ('highway', 'traffic_signals', 's'), ('highway', 'stop', 'p'), ('highway', 'bus_stop', 'u'),
          ('barrier', 'bollard', 'o'), ('amenity', 'bicycle_parking', 'c'), ('leisure', 'picnic_table', 'i'))

# Shapes by 20 m square, for quick questions about what is near a point.
class Near:
    def __init__(self, shapes, reach, half=None):
        self.cells = collections.defaultdict(set)
        self.shapes, self.half = shapes, half
        for i, p in enumerate(shapes):
            closed = half is None
            if closed:
                xs, zs = [x for x, _ in p], [z for _, z in p]
                for u in range(int(min(xs) // 20), int(max(xs) // 20) + 1):
                    for v in range(int(min(zs) // 20), int(max(zs) // 20) + 1):
                        self.cells[u, v].add(i)
                continue
            for a, b in zip(p, p[1:]):
                r = reach + half[i]
                for u in range(int((min(a[0], b[0]) - r) // 20), int((max(a[0], b[0]) + r) // 20) + 1):
                    for v in range(int((min(a[1], b[1]) - r) // 20), int((max(a[1], b[1]) + r) // 20) + 1):
                        self.cells[u, v].add((i, a, b))
    def within(self, x, z):
        return any(contains(self.shapes[i], x, z) for i in self.cells.get((int(x // 20), int(z // 20)), ()))
    # The nearest way: metres from its edge (or centre line), the two ends of its piece and half its width.
    def edge(self, x, z, centre=False):
        return min(((gap(x, z, a, b) - (0 if centre else self.half[i]), a, b, self.half[i]) for i, a, b in self.cells.get((int(x // 20), int(z // 20)), ())), key=lambda q: q[0], default=(99, (0, 0), (1, 0), 0))

span = lambda p: sum(math.dist(a, b) for a, b in zip(p, p[1:]))

# The parts of a line where `bad` is false.
def pieces(p, bad):
    out, now = [], []
    for k, (a, b) in enumerate(zip(p, p[1:])):
        n = max(1, int(math.dist(a, b) / .4))
        for i in range(n + (k == len(p) - 2)):
            q = (a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
            if bad(*q):
                out, now = out + [now], []
            else:
                now.append(q)
    return [simplify(q, .02, [i for i, v in enumerate(q) if v in p]) for q in out + [now] if len(q) > 1]

def split(way, solid):
    if not any(solid.within(*q) for a, b in zip(way['p'], way['p'][1:]) for q in [(a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8) for i in range(9)]):
        return [way]
    joints = {way['p'][i] for i in way.get('j', ())}
    return [dict(way, p=q, **({'j': [i for i, v in enumerate(q) if v in joints]} if 'j' in way else {})) for q in pieces(way['p'], solid.within) if span(q) > 2]

# The west bank from the South Water Street bridge up to Washington Street, along the sidewalk of Memorial Boulevard.
SHORE = [(-419.9, 219.7), (-424.6, 199), (-422.8, 180.4), (-427.9, 173.9), (-428.1, 158.9), (-437.6, 124.8), (-456.1, 66.5), (-457.2, 59.6),
         (-454.6, 53.4), (-456.1, 43.4), (-462.6, 41.6), (-467.4, 33.2), (-475.6, 16.6), (-485.9, 1), (-496.6, -13.6), (-519.6, -42.2), (-544.6, -71.4),
         (-545.5, -75.6), (-546, -79), (-556, -87), (-563.6, -92.4)]

# Rings that share edges, as one ring.
def join(polys):
    edges = {}
    for p in polys:
        p = p if area(p) > 0 else p[::-1]
        for a, b in zip(p, p[1:] + p[:1]):
            if (b, a) in edges:
                del edges[b, a]
            else:
                edges[a, b] = 1
    after = dict(edges)
    start = next(iter(after))[0]
    out, follow = [start], {a: b for a, b in after}
    while follow[out[-1]] != start:
        out.append(follow[out[-1]])
    assert len(out) == len(after), 'The river is in several pieces'
    return out

# The parts of streets and paths over open water: how far the deck reaches to each side of a line. Sidewalks beside a
# street share its deck.
def bridges(river, roads, paths):
    def over(p):
        parts, now = [], []
        for a, b in zip(p, p[1:]):
            n = max(1, int(math.dist(a, b) / .5))
            for i in range(n):
                q = (a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
                if contains(river, *q):
                    now.append(q)
                elif now:
                    parts, now = parts + [now], []
        ends = [q for q in parts + [now] if len(q) > 6 and math.dist(q[0], q[-1]) > 3]
        out = []
        for q in ends:
            (x, z), (X, Z), l = q[0], q[-1], math.dist(q[0], q[-1])
            ux, uz = (X - x) / l * 1.6, (Z - z) / l * 1.6
            out.append([(x - ux, z - uz), (X + ux, Z + uz)])
        return out
    decks = [[-r['w'] / 2 - .4, r['w'] / 2 + .4, q] for r in roads for q in over(r['p']) if any(inside(e, -20) for e in q)]
    alone = []
    for p in paths:
        for q in over(p['p']):
            if not any(inside(e, -20) for e in q):
                continue
            for d in decks:
                (x, z), (X, Z) = d[2]
                l = math.dist(*d[2])
                off = [((a - x) * -(Z - z) + (b - z) * (X - x)) / l for a, b in q]
                on = [((a - x) * (X - x) + (b - z) * (Z - z)) / l for a, b in q]
                if max(map(abs, off)) < 15 and abs(off[0] - off[1]) < 6 and min(on) < l * .7 and max(on) > l * .3:
                    d[0], d[1] = min(d[0], min(off) - p['w'] / 2 - .4), max(d[1], max(off) + p['w'] / 2 + .4)
                    break
            else:
                alone.append([-p['w'] / 2 - .4, p['w'] / 2 + .4, q])
    # Where the bank runs at an angle, a deck reaches on until both its corners are on land.
    for d in decks + alone:
        for end in (0, 1):
            (x, z), (X, Z) = d[2][1 - end], d[2][end]
            l = math.dist((x, z), (X, Z))
            ux, uz = (X - x) / l, (Z - z) / l
            flip = 1 if end else -1
            for more in range(25):
                q = (X + ux * more / 2, Z + uz * more / 2)
                if not any(contains(river, q[0] - uz * flip * s + ux * k, q[1] + ux * flip * s + uz * k) for s in (d[0], (d[0] + d[1]) / 2, d[1]) for k in (0, .8)):
                    break
            d[2][end] = q
    return decks + alone

def build(folder):
    from PIL import Image
    nodes, tags, ways, relations = {}, {}, {}, {}
    for f in sorted(glob.glob(str(folder / 'osm*.xml'))):
        for e in ET.parse(f).getroot():
            t = {k.get('k'): k.get('v') for k in e.findall('tag')}
            if e.tag == 'node':
                nodes[e.get('id')] = local(float(e.get('lat')), float(e.get('lon')))
                if t:
                    tags[e.get('id')] = t
            elif e.tag == 'way':
                ways[e.get('id')] = [n.get('ref') for n in e.findall('nd')], t
            elif e.tag == 'relation':
                relations[e.get('id')] = [(m.get('type'), m.get('ref'), m.get('role')) for m in e.findall('member')], t
    points = lambda refs: [nodes[i] for i in refs if i in nodes]

    def rings(members, role):
        parts, out = [list(ways[r][0]) for k, r, q in members if k == 'way' and r in ways and (q or 'outer') == role], []
        while parts:
            r, grown = parts.pop(), True
            while r[0] != r[-1] and grown:
                grown = False
                for s in parts:
                    if s[0] == r[-1]: r = r + s[1:]
                    elif s[-1] == r[-1]: r = r + s[::-1][1:]
                    elif s[-1] == r[0]: r = s[:-1] + r
                    elif s[0] == r[0]: r = s[::-1][:-1] + r
                    else: continue
                    parts.remove(s)
                    grown = True
                    break
            if r[0] == r[-1]:
                out.append(points(r))
        return out

    # ---------- Ground: Terrarium pixels hold metres as red * 256 + green + blue / 256 - 32768.
    k, tiles = 2 ** ZOOM * 256, {}
    def pixel(px, py):
        at = px // 256, py // 256
        if at not in tiles:
            f = folder / ('el-%d-%d.png' % at)
            tiles[at] = Image.open(f).convert('RGB').load() if f.exists() else None
        if not tiles[at]:
            return None
        r, g, b = tiles[at][px % 256, py % 256]
        return r * 256 + g + b / 256 - 32768
    def height(x, z):
        lat, lon = geo(x, z)
        u, v = (lon + 180) / 360 * k - .5, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * k - .5
        a, b = int(u), int(v)
        h = [pixel(a + i, b + j) for j in (0, 1) for i in (0, 1)]
        known = [q for q in h if q is not None]
        h = [min(known) if q is None else q for q in h]
        fu, fv = u - a, v - b
        return (h[0] * (1 - fu) + h[1] * fu) * (1 - fv) + (h[2] * (1 - fu) + h[3] * fu) * fv
    nx, nz = (E - W) // CELL + 1, (S - N) // CELL + 1
    base = height(0, 0)
    grid = [[height(W + i * CELL, N + j * CELL) - base for i in range(nx)] for j in range(nz)]
    # Surveyed heights still carry bumps where buildings stood. Two light passes even them out.
    for _ in range(2):
        old = [r[:] for r in grid]
        for j in range(1, nz - 1):
            for i in range(1, nx - 1):
                near = old[j][i - 1] + old[j][i + 1] + old[j - 1][i] + old[j + 1][i]
                grid[j][i] = old[j][i] * .5 + near * .125
    def ground(x, z):
        u, v = min(max((x - W) / CELL, 0), nx - 1.001), min(max((z - N) / CELL, 0), nz - 1.001)
        a, b = int(u), int(v)
        u, v = u - a, v - b
        p, q, r, s = grid[b][a], grid[b][a + 1], grid[b + 1][a], grid[b + 1][a + 1]
        return p + (q - p) * u + (r - p) * v if u + v < 1 else s + (r - s) * (1 - u) + (q - s) * (1 - v)

    # ---------- Buildings
    buildings, models, used = [], {}, set()
    def building(t, outer, holes=()):
        p = ring(outer, .25)
        if len(p) < 3:
            return
        c, size = centre(p), abs(area(p))
        if not inside(c, -8) or size < 14:
            return
        p = p if area(p) > 0 else p[::-1]
        name, kind = next((n for x, z, n in NAMED if contains(p, x, z)), t.get('name')), KINDS.get(t.get('building', 'yes'), '')
        if name in MODELS:
            xs, zs = [a for a, _ in p], [b for _, b in p]
            models[name] = [min(xs), max(xs), min(zs), max(zs)]
            flats.append((p, 9))
            return
        if not kind:
            # Most footprints only say building=yes. Size and neighbourhood tell houses from halls.
            brown = 'Brown University' in t.get('operator', '') or name and re.search('Hall|House|Laborator|Center|Library', name)
            kind = 'u' if brown and size > 260 else 'o' if c[0] < -400 and size > 420 else 'h' if size < 330 else 's' if 205 < c[0] < 262 and -330 < c[1] < -60 else 'a'
        levels, high = number(t.get('building:levels')), number(t.get('height'))
        if not high:
            floors = levels or {'g': 1, 'r': 1, 'h': 2.5, 'a': 3, 'u': 3.5, 's': 2, 'o': 5, 'c': 3, 'p': 4}[kind]
            if not levels and kind == 'o':
                floors = 4 + int(size * 7.3) % (9 if c[0] < -560 else 3)
            if not levels and kind == 'u' and size < 420:
                floors = 2.6
            high = floors * (3.7 if kind in 'uoc' else 3.1) + (.7 if kind in 'uoas' else .3)
        buildings.append(dict(p=p, k=kind, h=max(2.6, high), n=name, holes=[ring(q, .25) for q in holes if len(q) > 4],
                              r=t.get('roof:shape'), c=c, size=size))
    flats = []
    for m, t in relations.values():
        if 'building' in t and t.get('type') == 'multipolygon':
            outer, inner = rings(m, 'outer'), rings(m, 'inner')
            used |= {r for _, r, q in m if q == 'outer'}
            for o in outer:
                building(t, o, inner if len(outer) == 1 else ())
    for i, (refs, t) in ways.items():
        if 'building' in t and i not in used and len(refs) > 3 and refs[0] == refs[-1]:
            building(t, points(refs))

    # ---------- Roads and paths, cut at the edge of the map. Junctions survive the simplifying.
    count = collections.Counter(r for refs, t in ways.values() if t.get('highway') in WIDTHS for r in set(refs))
    def cut(refs):
        out, now = [], []
        for r in refs:
            if r in nodes and inside(nodes[r], 40):
                now.append(r)
            else:
                out, now = out + [now], []
        return [p for p in out + [now] if len(p) > 1]
    roads, paths = [], []
    for refs, t in ways.values():
        k = t.get('highway')
        if not k or t.get('area') == 'yes' or t.get('tunnel') in ('yes', 'building_passage') or (number(t.get('layer')) is None and t.get('layer', '0').startswith('-')):
            continue
        for part in cut(refs):
            p = points(part)
            if k in WIDTHS:
                joints = [i for i, r in enumerate(part) if count[r] > 1]
                q = simplify(p, .3, joints)
                width = number(t.get('width')) or max(WIDTHS[k], 3.3 * (number(t.get('lanes')) or 0))
                roads.append(dict(k=k, w=min(width, 18), p=q, n=t.get('name'), one=t.get('oneway') == 'yes', bridge=t.get('bridge') == 'yes',
                                  j=[i for i, v in enumerate(q) if any(v == p[a] for a in joints)]))
            elif k in ('footway', 'path', 'pedestrian', 'steps', 'cycleway'):
                foot = t.get('footway')
                kind = 's' if k == 'steps' else 'x' if foot == 'crossing' else 'w' if foot == 'sidewalk' else 'f'
                paths.append(dict(k=kind, w=min(9, number(t.get('width')) or {'pedestrian': 5, 'steps': 2.8}.get(k, 2 if kind == 'w' else 2.6)),
                                  p=simplify(p, .25), brick=t.get('surface') in ('paving_stones', 'bricks', 'sett', 'paved', 'concrete:plates'), bridge=t.get('bridge') == 'yes'))

    # ---------- Lawns, water, parking and plazas
    areas = []
    def cover(t, p, holes=()):
        plaza = t.get('highway') in ('pedestrian', 'footway') and t.get('area') == 'yes' or t.get('place') == 'square'
        kind = 'z' if plaza else next((c for (k, v), c in AREAS.items() if t.get(k) == v), None)
        q = ring(p, .3)
        if kind and len(q) > 2 and abs(area(q)) > 8 and any(inside(a) for a in q):
            areas.append(dict(k=kind, p=q if area(q) > 0 else q[::-1], h=[ring(x, .3) for x in holes if len(x) > 4], n=t.get('name')))
    for refs, t in ways.values():
        if len(refs) > 3 and refs[0] == refs[-1]:
            cover(t, points(refs))
    for m, t in relations.values():
        if t.get('type') == 'multipolygon':
            outer, inner = rings(m, 'outer'), rings(m, 'inner')
            for o in outer:
                cover(t, o, inner if len(outer) == 1 else ())
    lines = []
    for refs, t in ways.values():
        kind = {'wall': 'w', 'retaining_wall': 'r', 'fence': 'f', 'hedge': 'h'}.get(t.get('barrier'))
        if kind:
            for part in cut(refs):
                lines.append(dict(k=kind, p=simplify(points(part), .25), h=number(t.get('height')) or 0))
    spots, pois = collections.defaultdict(list), []
    for i, t in tags.items():
        if not inside(nodes[i], -4):
            continue
        for k, v, c in POINTS:
            if t.get(k) == v:
                spots[c].append(nodes[i])
        what = t.get('shop') or (t.get('amenity') if t.get('amenity') in ('restaurant', 'cafe', 'fast_food', 'bar', 'pub', 'ice_cream', 'theatre', 'cinema', 'library', 'bank', 'pharmacy') or t.get('name') == 'East Side Post Office' else None)
        if t.get('name') and what:
            pois.append([t['name'], what, *flat([nodes[i]])])

    # ---------- Keep the ways clear: they stop at buildings, and walls and trees stay out of them
    solid = Near([b['p'] for b in buildings], 0)
    roads = [q for r in roads for q in split(r, solid)]
    paths = [q for r in paths for q in split(r, solid)]
    streets, ways = Near([r['p'] for r in roads], 9, [r['w'] / 2 for r in roads]), Near([r['p'] for r in paths], 3, [r['w'] / 2 for r in paths])
    lines = [dict(l, p=q) for l in lines for q in pieces(l['p'], lambda x, z: streets.edge(x, z)[0] < .5 or ways.edge(x, z, centre=True)[0] < .85) if span(q) > .8]
    def aside(x, z):
        for way, room in ((ways, .1), (streets, .9)) * 3:
            d, a, b, half = way.edge(x, z)
            if d < room - .01:
                l = math.dist(a, b) or 1
                side = 1 if (x - a[0]) * -(b[1] - a[1]) + (z - a[1]) * (b[0] - a[0]) > 0 else -1
                x, z = x - side * (b[1] - a[1]) / l * (room - d), z + side * (b[0] - a[0]) / l * (room - d)
        return x, z
    spots['t'] = [q for q in map(lambda q: aside(*q), spots['t']) if streets.edge(*q)[0] > .3 and ways.edge(*q)[0] > -.12 and not solid.within(*q)]

    # ---------- Level the ground under the hand-made halls and the Main Green, and the river between its walls.
    level = lambda i, j: (W + i * CELL, N + j * CELL)
    green = [(-44, -52), (40, -52), (40, 72), (-44, 72)]
    for p, reach in [(green, 14)] + flats:
        c = centre(p)
        inner = [(i, j) for j in range(nz) for i in range(nx) if contains(p, *level(i, j)) or min(gap(*level(i, j), a, b) for a, b in zip(p, p[1:] + p[:1])) < 7] if len(p) < 200 else []
        if not inner:
            continue
        mean = sum(grid[j][i] for i, j in inner) / len(inner)
        for i, j in inner:
            grid[j][i] = mean
    river = join([a['p'] for a in areas if a['k'] == 'w' and abs(area(a['p'])) > 2500])
    # The river runs under Memorial Boulevard; its open part starts at the boulevard's sidewalk.
    first, last = (min(range(len(river)), key=lambda i: math.dist(river[i], q)) for q in (SHORE[0], SHORE[-1]))
    river = SHORE + (river[last + 1:first] if last < first else river[last + 1:] + river[:first])
    areas = [a for a in areas if a['k'] != 'w' or abs(area(a['p'])) <= 2500] + [dict(k='w', p=river, h=[], n='Providence River')]
    decks = bridges(river, roads, paths)
    wet = {(i, j) for j in range(nz) for i in range(nx) if contains(river, *level(i, j))}
    water = sorted(grid[j][i] for i, j in wet)[len(wet) // 2]
    # The ground carries on across the river at the height of its banks and bridges. Open water is cut out of it later.
    near = lambda i, j: [(i + a, j + b) for a, b in ((-1, 0), (1, 0), (0, -1), (0, 1)) if 0 <= i + a < nx and 0 <= j + b < nz]
    for i, j in {(i + a, j + b) for i, j in wet for a in (-1, 0, 1) for b in (-1, 0, 1)} - wet:
        if 0 <= i < nx and 0 <= j < nz:
            grid[j][i] = max(grid[j][i], water + 2.6)
    fixed = {}
    for left, right, p in decks:
        a, b = (max(water + 3.2, *(grid[j][i] for i, j in sorted(((i, j) for j in range(nz) for i in range(nx) if (i, j) not in wet), key=lambda q: math.dist(level(*q), e))[:2])) for e in (p[0], p[-1]))
        for i, j in wet:
            if gap(*level(i, j), p[0], p[-1]) < max(-left, right) + 9:
                t = math.dist(p[0], level(i, j)) / (math.dist(p[0], level(i, j)) + math.dist(p[-1], level(i, j)))
                fixed[i, j] = max(fixed.get((i, j), -99), a + (b - a) * t)
    for i, j in wet:
        grid[j][i] = fixed.get((i, j), water + 3)
    for _ in range(300):
        for i, j in wet - set(fixed):
            q = near(i, j)
            grid[j][i] = sum(grid[v][u] for u, v in q) / len(q)
    for k in spots:
        spots[k] = [q for q in spots[k] if not contains(river, *q)]

    # ---------- Trees in the yards and parks that OpenStreetMap leaves out, and lamps along the campus walks
    cells = collections.defaultdict(list)
    def mark(a, b, r):
        n = max(1, int(math.dist(a, b) / 6))
        for i in range(n + 1):
            x, z = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n
            for u in (-1, 0, 1):
                for v in (-1, 0, 1):
                    cells[int(x // 12) + u, int(z // 12) + v].append((a, b, r))
    for b in buildings:
        for a, c in zip(b['p'], b['p'][1:] + b['p'][:1]):
            mark(a, c, 3.4)
    for n, (a, b, c, d) in models.items():
        q = [(a, c), (b, c), (b, d), (a, d)]
        for u, v in zip(q, q[1:] + q[:1]):
            mark(u, v, 8)
    for r in roads:
        for a, b in zip(r['p'], r['p'][1:]):
            mark(a, b, r['w'] / 2 + 1.4)
    for r in paths:
        for a, b in zip(r['p'], r['p'][1:]):
            mark(a, b, r['w'] / 2 + .9)
    def clear(x, z, extra=0):
        return all(gap(x, z, a, b) > r + extra for a, b, r in cells[int(x // 12), int(z // 12)])
    solid = [b['p'] for b in buildings] + [[(a, c), (b, c), (b, d), (a, d)] for a, b, c, d in models.values()]
    bare = [a['p'] for a in areas if a['k'] in 'kwptz']
    boxes = [(min(a for a, _ in p), max(a for a, _ in p), min(b for _, b in p), max(b for _, b in p), p) for p in solid + bare]
    hit = lambda x, z: any(a <= x <= b and c <= z <= d and contains(p, x, z) for a, b, c, d, p in boxes)
    r = random.Random(1764)
    planted, taken = [], collections.defaultdict(list)
    def room(x, z, d):
        return all(math.hypot(x - a, z - b) > d for u in (-1, 0, 1) for v in (-1, 0, 1) for a, b in taken[int(x // 10) + u, int(z // 10) + v])
    for x, z in spots['t']:
        taken[int(x // 10), int(z // 10)].append((x, z))
    greens = [a['p'] for a in areas if a['k'] in 'gf']
    tries = 0
    while len(planted) < 2600 and tries < 60000:
        tries += 1
        x, z = r.uniform(W + 12, E - 12), r.uniform(N + 12, S - 12)
        # Downtown is paved; the Main and Quiet Greens have their surveyed elms.
        if x < -430 and not any(contains(p, x, z) for p in greens) or -100 < x < 40 and -55 < z < 80:
            continue
        if not room(x, z, 8.5) or not clear(x, z) or hit(x, z):
            continue
        planted.append((x, z))
        taken[int(x // 10), int(z // 10)].append((x, z))
    lamps = list(spots['l'])
    for p in paths:
        if p['k'] not in 'f' or not any(-110 < x < 290 and -350 < z < 260 for x, z in p['p']):
            continue
        run = 9
        for a, b in zip(p['p'], p['p'][1:]):
            length = math.dist(a, b)
            while run < length:
                t, s = run / length, r.choice((-1, 1)) * (p['w'] / 2 + .75)
                x, z = a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / length * s, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / length * s
                if clear(x, z, -.75) and not hit(x, z) and all(math.dist((x, z), q) > 21 for q in lamps):
                    lamps.append((x, z))
                run += 26
            run -= length
    spots['y'], spots['l'] = planted, lamps
    spots = {k: sorted(v) for k, v in spots.items()}

    heights = [round(v * 10) for row in grid for v in row]
    return dict(
        credit='© OpenStreetMap contributors', bounds=BOUNDS, cell=CELL, nx=nx, nz=nz, water=round(water * 10),
        ground=[a - b for a, b in zip(heights, [0] + heights[:-1])],
        models={k: [round(v, 1) for v in q] for k, q in models.items()},
        buildings=[[b['k'], round(b['h'] * 10), delta(b['p']), b['n'] or 0, [delta(h) for h in b['holes']] or 0] for b in buildings],
        roads=[[q['k'][0] if q['k'] != 'service' else 'v', round(q['w'] * 10), delta(q['p']), q['n'] or 0, int(q['one']), int(q['bridge']), q['j']] for q in roads],
        paths=[[p['k'], round(p['w'] * 10), delta(p['p']), int(p['brick'])] for p in paths],
        areas=[[a['k'], delta(a['p']), [delta(h) for h in a['h']] or 0, a['n'] or 0] for a in areas],
        lines=[[l['k'], delta(l['p']), round(l['h'] * 10)] for l in lines],
        decks=[[round(l * 10), round(r * 10), delta(p)] for l, r, p in decks],
        points={k: delta(v) for k, v in spots.items()}, shops=pois)

if __name__ == '__main__':
    folder = Path(sys.argv[1]).resolve()
    if '--download' in sys.argv:
        folder.mkdir(parents=True, exist_ok=True)
        download(folder)
    # The ways through buildings: see passages.py, which stands beside this file.
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import passages
    data = passages.apply(build(folder))
    text = json.dumps(data, separators=(',', ':'), ensure_ascii=False)
    out = Path(__file__).resolve().parent.parent / 'src' / 'campus.json'
    out.write_text(text, encoding='utf-8')
    import zlib
    print('%s: %d KB, %d KB compressed' % (out.name, len(text.encode()) / 1024, len(zlib.compress(text.encode(), 9)) / 1024))
    print({k: len(data[k]) for k in ('buildings', 'roads', 'paths', 'areas', 'lines', 'shops')}, {k: len(v) // 2 for k, v in data['points'].items()})
    print('water', data['water'] / 10, 'models', data['models'])
