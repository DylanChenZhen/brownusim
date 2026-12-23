"""Draw the pen strokes of the interface into src/strokes.css. Only Python's standard library is needed.

A side of a box is one or two pulls of a dry nib: a thin shape that swells, breaks and runs a little past the corner.
border-image keeps the corners and the weight of the line, and stretches only the length."""
from math import cos, pi, sin
from pathlib import Path
from random import Random

INK, PAPER, RED, GOLD, PENCIL = '#2a1a14', '#fbf7ec', '#c00404', '#ffc72c', '#8d7a68'


def stroke(points, weight, rnd):
    """The outline of one pull along the points: thin where the pen lands and leaves, uneven between."""
    left, right, n, swell = [], [], len(points) - 1, rnd.random() * 6
    for i, (x, y) in enumerate(points):
        ax, ay = points[max(i - 1, 0)]
        bx, by = points[min(i + 1, n)]
        size = ((bx - ax) ** 2 + (by - ay) ** 2) ** .5 or 1
        t = i / n
        w = weight / 2 * min(1, .3 + 6 * t, .22 + 5 * (1 - t)) * (1 + .3 * sin(swell + t * 7) + rnd.uniform(-.14, .14))
        nx, ny = -(by - ay) / size * w, (bx - ax) / size * w
        left.append((x + nx, y + ny))
        right.append((x - nx, y - ny))
    dots = ['%g %g' % (round(x, 1), round(y, 1)) for x, y in left + right[::-1]]
    return 'M' + 'L'.join(dots) + 'Z'


def pull(a, b, weight, rnd, wander=.7, step=17):
    """A straight side drawn by hand: it bows a little and never lands quite on its ends."""
    (ax, ay), (bx, by) = a, b
    size = ((bx - ax) ** 2 + (by - ay) ** 2) ** .5
    n, bow, tilt = max(4, int(size / step)), rnd.uniform(-1, 1) * wander, rnd.uniform(-1, 1) * wander * .8
    nx, ny = -(by - ay) / size, (bx - ax) / size
    points = []
    for i in range(n + 1):
        t = i / n
        off = bow * sin(pi * t) + tilt * (t - .5) + rnd.uniform(-.14, .14)
        points.append((ax + (bx - ax) * t + nx * off, ay + (by - ay) * t + ny * off))
    return stroke(points, weight, rnd)


def side(a, b, weight, rnd, over=4, breaks=1):
    """A side of a box in one to three pulls, with a gap where the pen lifts."""
    (ax, ay), (bx, by) = a, b
    size = ((bx - ax) ** 2 + (by - ay) ** 2) ** .5
    ux, uy = (bx - ax) / size, (by - ay) / size
    cuts = [-rnd.uniform(.3, 1) * over]
    for i in range(breaks):
        at = size * ((i + 1) / (breaks + 1) + rnd.uniform(-.13, .13))
        cuts += [at, at + rnd.uniform(-1.5, 2.6)]
    cuts.append(size + rnd.uniform(.3, 1) * over)
    return ''.join(pull((ax + ux * s, ay + uy * s), (ax + ux * e, ay + uy * e), weight, rnd)
                   for s, e in zip(cuts[::2], cuts[1::2]))


def box(seed, w, h, weight, breaks=(1, 0)):
    rnd, m = Random(seed), 6
    corners = [(m, m), (w - m, m), (w - m, h - m), (m, h - m)]
    return ''.join(side(corners[i], corners[(i + 1) % 4], weight * (1.15 if i in (1, 2) else .9), rnd,
                        breaks=breaks[i % 2]) for i in range(4))


def rule(seed, weight=1.5, breaks=2):
    return side((1, 3), (599, 3), weight, Random(seed), over=0, breaks=breaks)


def loop(seed, cx, cy, rx, ry, start, turns, weight, grow=.0, wander=.03):
    rnd, points, n = Random(seed), [], int(30 * turns)
    for i in range(n + 1):
        t = i / n
        a, k = start + turns * 2 * pi * t, 1 + grow * (t - .5) + wander * sin(t * 9 + seed)
        points.append((cx + cos(a) * rx * k, cy + sin(a) * ry * k))
    return stroke(points, weight, rnd)


def picture(w, h, path, color, extra=''):
    svg = ("<svg xmlns='http://www.w3.org/2000/svg' width='%g' height='%g' viewBox='0 0 %g %g'%s><path fill='%s' d='%s'/></svg>"
           % (w, h, w, h, extra, color, path))
    return 'url("data:image/svg+xml,' + svg.replace('%', '%25').replace('#', '%23').replace('<', '%3C').replace('>', '%3E') + '")'


def oval(cx, cy, rx, ry, a=0, b=1, n=26):
    return [(cx + cos(2 * pi * (a + (b - a) * i / n)) * rx, cy + sin(2 * pi * (a + (b - a) * i / n)) * ry) for i in range(n + 1)]


def bend(*p, n=14):
    """Points along a cubic curve."""
    return [tuple(sum(k * q[j] for k, q in zip(((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3), p))
                  for j in (0, 1)) for t in (i / n for i in range(n + 1))]


def bruno():
    """Bruno in his sweater, for the loading screen: flat colours first, then the pen, a little off them."""
    rnd = Random(12)
    flat = lambda points, color: "<path fill='%s' d='M%sZ'/>" % (color, 'L'.join('%g %g' % (round(x, 1), round(y, 1)) for x, y in points))
    fur, dark, tan = '#8a5432', '#6b3d25', '#e3bd92'
    chest = [*bend((62, 134), (36, 146), (26, 166), (21, 197)), *bend((180, 197), (175, 166), (164, 146), (138, 134))]
    out = flat(chest, RED) + flat([(139, 137), *bend((139, 137), (165, 148), (175, 170), (180, 197)), (150, 197)], '#930707')
    out += flat(oval(58, 47, 22, 21), fur) + flat(oval(143, 47, 22, 21), dark) + flat(oval(59, 49, 11, 11), tan) + flat(oval(142, 49, 11, 11), tan)
    out += flat(oval(100, 87, 58, 52), fur) + flat(oval(100, 87, 58, 52, -.17, .25) + bend((100, 139), (128, 126), (140, 86), (127, 41)), dark)
    out += flat(oval(100, 107, 27, 19), tan) + flat(oval(100, 98, 10, 6.5), INK) + flat(oval(78, 80, 4.6, 6), INK) + flat(oval(122, 80, 4.6, 6), INK)
    out += flat(oval(79.5, 78, 1.4, 1.8), PAPER) + flat(oval(123.5, 78, 1.4, 1.8), PAPER)
    letter = [(84, 152), (106, 152), (114, 156), (115, 165), (108, 170), (116, 174), (117, 185), (109, 191), (84, 191), (84, 186), (88, 185), (88, 158), (84, 157)]
    out += flat(letter, PAPER) + flat([(95, 158), (104, 158), (107, 162), (104, 167), (95, 167)], RED) + flat([(95, 174), (105, 174), (109, 179), (105, 185), (95, 185)], RED)
    pen = [(oval(57, 46, 22.5, 21.5, .37, 1.07), 2.6), (oval(144, 46, 22.5, 21.5, -.55, .13), 2.6),
           (oval(59, 49, 11, 11, .45, .95), 1.4), (oval(142, 49, 11, 11, .5, 1), 1.4),
           (oval(100, 86, 59, 53, -.4, -.1), 2.8), (oval(101, 87, 58, 53, -.08, .3), 3.4), (oval(99, 87, 58.5, 52.5, .31, .59), 2.6),
           (oval(100, 107, 28, 20, .56, .97), 1.5), (oval(101, 107, 27, 19.5, .02, .5), 1.7),
           (bend((100, 104), (99, 109), (100, 111), (100, 113)), 2), (bend((87, 113), (91, 119), (97, 119), (100, 113)), 2), (bend((100, 113), (104, 120), (110, 118), (114, 111)), 2),
           (bend((71, 71), (74, 67), (79, 66), (84, 69)), 2), (bend((116, 69), (121, 66), (126, 67), (129, 71)), 2),
           (bend((60, 134), (35, 146), (25, 166), (20, 200)), 3), (bend((140, 133), (166, 146), (177, 166), (182, 201)), 3.4),
           (bend((63, 136), (82, 150), (118, 150), (138, 135)), 2.2), (bend((50, 170), (52, 180), (52, 188), (51, 198)), 1.8), (bend((150, 169), (148, 180), (148, 189), (150, 198)), 1.8)]
    lines = ''.join(stroke(p, w, rnd) for p, w in pen)
    lines += ''.join(pull((126 + 5.5 * i, 126 - 5 * i), (134 + 5.5 * i, 108 - 6 * i), 1.5, rnd, .3, 4) for i in range(6))
    lines += ''.join(pull((156 + 4 * i, 196 - i), (164 + 3 * i, 178 - i), 1.4, rnd, .3, 4) for i in range(4))
    lines += pull((8, 199), (92, 199.5), 2.4, rnd) + pull((97, 199), (194, 198.6), 2, rnd)
    return ("url(\"data:image/svg+xml," + ("<svg xmlns='http://www.w3.org/2000/svg' width='200' height='204' viewBox='0 0 200 204'>"
            + out + "<path fill='%s' d='%s'/></svg>" % (INK, lines)).replace('#', '%23').replace('<', '%3C').replace('>', '%3E') + '")')


loose = " preserveAspectRatio='none'"
frame = ' 16/16px/6px'
heavy, light = box(4, 260, 130, 2.5), box(9, 220, 100, 1.5)
names = {
    'box': picture(260, 130, heavy, INK) + frame,
    'box-light': picture(220, 100, light, PENCIL) + frame,
    'box-paper': picture(220, 100, light, PAPER) + frame,
    'under': picture(600, 6, rule(3), INK, loose) + ' 0 0 6/0 0 6px/0 0 3px',
    'under-red': picture(600, 6, rule(8, 2.6, 0), RED, loose) + ' 0 0 6/0 0 6px/0 0 3px',
    'under-light': picture(600, 6, rule(12, 1.3), PENCIL, loose) + ' 0 0 6/0 0 6px/0 0 3px',
    'over-light': picture(600, 6, rule(17, 1.3), PENCIL, loose) + ' 6 0 0/6px 0 0/3px 0 0',
    # The red circle around the chosen thing goes round nearly twice, as on a contact sheet.
    'circled': picture(100, 72, loop(5, 50, 36, 45, 31, -1.1, 1.62, 2.3, .07, .035), RED, loose),
    'disc': picture(120, 120, loop(2, 60, 60, 57, 57, -2, 1.06, 2.6, .015, .008), INK, loose),
    'bruno': bruno(),
}
css = '/* Pen strokes, drawn by tools/make_strokes.py. */\n:root{\n' + ''.join(
    '--%s:%s;\n' % item for item in names.items()) + '}\n'
(Path(__file__).resolve().parent.parent / 'src/strokes.css').write_text(css, encoding='utf-8')
print(len(css), 'bytes')
