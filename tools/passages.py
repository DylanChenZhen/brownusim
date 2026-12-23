"""Ways through and under buildings: arches, open ground floors, covered drives and terraces.

    python3 tools/passages.py      put this table into src/campus.json (safe to repeat)

make_map.py cuts every way at the buildings and leaves out the ones that OpenStreetMap marks as tunnels, so the walks
through buildings are lost; it calls apply() at its end to put them back. Places come from the ways that OpenStreetMap
draws through each building (tunnel=building_passage, covered=yes or a lower layer); widths and heights are estimates
from photographs, fitted to the storeys that the game draws. Metres in the local frame, as in make_map.py."""
import json, math
from pathlib import Path

# Building (or None), kind (a: round arch, f: flat ceiling), width, height above the highest ground on the way, start
# and end just outside the walls.
PASSAGES = [
    # Under the glass bridge between the two wings, from the court to Meeting Street.
    ('Sidney Frank Hall', 'f', 8.3, 4.0, (134.8, -289.0), (134.7, -283.7)),
    # Steps between the two life sciences buildings, under the bay of the second.
    ('Grimshaw-Gudewicz Biomedical Building', 'f', 3.1, 2.9, (113.3, -282.5), (127.6, -282.5)),
    # MoChamp: the ground floor between Morriss and Champlin.
    ('Champlin Hall', 'f', 4.9, 3.4, (159.6, -416.05), (168.1, -416.05)),
    # Keeney Quad: four arches from Benevolent Street into the two courts.
    ('Everett-Poland Building', 'a', 3.0, 3.6, (-61.15, 187.6), (-62.25, 201.2)),
    ('Everett-Poland Building', 'a', 3.0, 3.6, (-37.35, 189.4), (-38.35, 203.0)),
    ('Everett-Poland Building', 'a', 3.0, 3.6, (-20.45, 190.9), (-21.55, 204.6)),
    ('Everett-Poland Building', 'a', 3.0, 3.6, (3.35, 192.8), (2.25, 206.4)),
    ('Wayland', 'a', 4.0, 5.1, (43.1, 138.2), (57.6, 138.2)),
    ('Engineering Research Center', 'f', 5.2, 5.3, (362.6, 39.8), (361.95, 22.9)),
    ('Chen Family Hall', 'f', 7.0, 2.85, (313.4, 310.3), (332.0, 310.3)),
    ('College Building', 'a', 3.2, 3.85, (-355.0, -20.7), (-348.0, -5.4)),
    ('Chace Center', 'f', 3.2, 3.5, (-363.8, -50.0), (-357.4, -29.6)),
    (None, 'f', 5.2, 3.0, (-362.5, -51.65), (-356.7, -53.35)),
    ('SoMain Barn Building', 'f', 2.8, 2.6, (-152.4, 533.85), (-140.7, 527.3)),
    # OpenStreetMap leads the walk under this wing on a lower layer.
    ('Orwig Music Hall', 'f', 3.0, 3.1, (540.4, 227.5), (539.9, 235.4)),
    # Drives.
    (None, 'f', 5.0, 3.6, (-458.5, -1396.6), (-456.6, -1417.0)),
    (None, 'f', 5.0, 3.8, (-571.2, 208.9), (-543.4, 228.4)),
    (None, 'f', 8.8, 3.2, (-388.2, -1147.0), (-376.9, -1148.0)),
    ('Hamilton House', 'f', 4.4, 3.1, (569.6, -251.2), (570.3, -245.6)),
]
# The missing pieces of walks and drives: kind and width as in campus.json, then the line.
WALKS = [
    ('f', 2.6, (132.3, -288.6), (132.4, -284.4)),
    ('s', 2.6, (114.0, -283.5), (114.8, -282.5), (126.0, -282.5), (127.6, -282.9)),
    ('f', 2.6, (160.1, -416.3), (167.4, -416.3)),
    ('f', 2.6, (-62.1, 188.1), (-61.3, 189.0), (-62.1, 199.6), (-62.2, 200.6)),
    ('f', 2.6, (-36.4, 189.7), (-37.4, 190.6), (-38.3, 201.6), (-38.5, 202.4)),
    ('f', 2.6, (-20.2, 191.1), (-20.5, 192.2), (-21.5, 203.4), (-21.0, 204.0)),
    ('f', 2.6, (3.6, 193.5), (3.2, 194.4), (2.4, 205.4), (2.5, 206.3)),
    ('f', 2.6, (43.3, 137.7), (44.4, 138.2), (57.3, 138.2)),
    ('f', 2.6, (27.6, -78.0), (27.6, -64.6)),
    ('f', 2.6, (361.8, 39.6), (362.7, 38.2), (362.5, 24.4), (361.6, 23.6)),
    ('f', 2.6, (328.9, 311.5), (315.9, 310.3)),
    ('f', 2.6, (-354.6, -20.0), (-348.3, -6.2), (-347.6, -4.6)),
    ('f', 2.6, (-363.5, -49.2), (-357.8, -30.3)),
    ('f', 2.6, (-361.8, -51.8), (-357.5, -53.1)),
    ('w', 2.0, (-151.6, 533.4), (-141.2, 527.6)),
    ('f', 2.6, (541.8, 207.0), (540.5, 218.5)),
    ('f', 2.6, (539.7, 228.1), (540.3, 228.7), (539.9, 235.2), (538.4, 243.2), (531.1, 244.7)),
    # Walks that the outline of the building covered by a hand's breadth, moved out of the wall.
    ('f', 2.6, (116.7, -457.8), (115.5, -456.8), (93.0, -456.8), (91.7, -458.2)),
    ('f', 2.6, (496.1, -549.2), (496.7, -547.8), (506.9, -551.3), (506.3, -553.0)),
    # The terrace between the towers of the Graduate Center, on the level of their doors.
    ('f', 2.6, (154.7, 324.6), (154.6, 336.6)),
    ('f', 2.6, (136.4, 324.7), (136.4, 330.0), (154.6, 330.3), (169.6, 330.3)),
    # The terrace before the Biomedical Center.
    ('f', 2.6, (26.4, -286.2), (48.2, -287.0), (68.0, -287.7), (70.3, -287.6)),
    ('f', 2.6, (49.2, -298.8), (48.2, -287.0)),
    # Under roofs on posts.
    ('f', 2.6, (-619.9, -142.7), (-617.6, -138.8)),
    ('f', 2.6, (-184.2, -124.4), (-163.7, -124.6)),
    ('f', 2.6, (525.5, 365.5), (533.8, 365.0)),
]
DRIVES = [((-458.4, -1397.3), (-456.7, -1416.2)), ((-570.3, 209.5), (-544.2, 227.8)), ((-387.3, -1149.8), (-378.1, -1150.5)), ((-386.9, -1146.1), (-377.8, -1146.8)), ((570.2, -250.6), (570.9, -246.6))]
# Walks that the way through replaces, by their two ends.
REPLACED = [((114.0, -283.5), (124.6, -283.8)),
            # The round stair of the Graduate Center: gradTerrace() in src/showpieces.js builds steps in its place.
            ((203.4, 323.7), (202.3, 324.1)), ((202.3, 324.1), (204.0, 324.1)), ((204.0, 324.1), (205.9, 321.2)), ((209.2, 323.6), (210.8, 323.7))]
# Buildings that are something else, found by a point inside: a new kind ('t': an open terrace, 'r': a roof on posts),
# or a new outline.
KINDS = [((48, -292), 't'), ((172, 315), 't'), ((-412, -115), 'r')]
OUTLINES = [('Graduate Center E', [(170.1, 310.6), (193.8, 310.8), (194.2, 348.7), (170.1, 348.7)])]
TERRACES = [[(134.5, 325.1), (170.1, 324.9), (170.1, 336.4), (150.9, 336.4), (150.9, 339.8), (145.8, 339.9), (145.8, 336.5), (134.5, 336.5)],
            [(28.5, -284.3), (27.9, -297.4), (58.1, -298.8), (69.2, -299.3), (69.8, -286.3)]]

def pack(points):
    out, x, z = [], 0, 0
    for a, b in points:
        a, b = round(a * 10), round(b * 10)
        out += [a - x, b - z]
        x, z = a, b
    return out

def unpack(line):
    out, x, z = [], 0, 0
    for i in range(0, len(line), 2):
        x, z = x + line[i], z + line[i + 1]
        out.append((x / 10, z / 10))
    return out

def contains(p, x, z):
    odd = False
    for (a, b), (c, d) in zip(p, p[1:] + p[:1]):
        if (b > z) != (d > z) and x < (c - a) * (z - b) / (d - b) + a:
            odd = not odd
    return odd

def ground(data):
    """Height of the ground, as elevation() in src/terrain.js."""
    (west, north, *_), cell, nx, nz, heights, h = data['bounds'], data['cell'], data['nx'], data['nz'], [], 0
    for d in data['ground']:
        h += d
        heights.append(h / 10)
    def at(x, z):
        u, v = min(max((x - west) / cell, 0), nx - 1.0001), min(max((z - north) / cell, 0), nz - 1.0001)
        i, j = int(u), int(v)
        a, b, k = u - i, v - j, j * nx + i
        p, q, r, s = heights[k], heights[k + 1], heights[k + nx], heights[k + nx + 1]
        return p + (q - p) * a + (r - p) * b if a + b < 1 else s + (r - s) * (1 - a) + (q - s) * (1 - b)
    return at

def apply(data):
    """Put the passages into a map, replacing those of an earlier call. What they add ends in a 1."""
    data['paths'] = [p for p in data['paths'] if len(p) < 5]
    data['roads'] = [r for r in data['roads'] if len(r) < 8]
    data['areas'] = [a for a in data['areas'] if len(a) < 5]
    same = lambda line, ends: all(math.dist(p, q) < .3 for p, q in zip((line[0], line[-1]), ends))
    data['paths'] = [p for p in data['paths'] if not any(same(unpack(p[2]), e) or same(unpack(p[2])[::-1], e) for e in REPLACED)]
    for name, outline in OUTLINES:
        next(b for b in data['buildings'] if b[3] == name)[2] = pack(outline)
    for point, kind in KINDS:
        for b in data['buildings']:
            if not b[3] and contains(unpack(b[2]), *point):
                b[0] = kind
                if kind == 'r':
                    b[1] = 34
    data['areas'] += [['z', pack(p), 0, 0, 1] for p in TERRACES]
    data['paths'] += [[k, round(w * 10), pack(p), 1, 1] for k, w, *p in WALKS]
    data['roads'] += [['v', 42, pack(p), 0, 0, 0, [0, 1], 1] for p in DRIVES]
    height, out = ground(data), []
    for name, kind, w, h, a, b in PASSAGES:
        n = math.ceil(math.dist(a, b))
        top = max(height(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)) + h
        out.append([name or 0, kind, round(w * 10), round(top * 10), pack([a, b])])
    data['passages'] = out
    return data

if __name__ == '__main__':
    path = Path(__file__).resolve().parent.parent / 'src' / 'campus.json'
    data = apply(json.loads(path.read_text(encoding='utf-8')))
    path.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False), encoding='utf-8')
    print(len(data['passages']), 'passages,', len(WALKS), 'walks and', len(DRIVES), 'drives')
