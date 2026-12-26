# Follows the strokes of the signature photo in pen order and writes brand/signature.json (points) and brand/signature.svg.  python3 trace.py <image>
import sys, json, heapq, math, os
from PIL import Image
im = Image.open(sys.argv[1]).convert('L'); W, H = im.size; px = im.load(); here = os.path.dirname(os.path.abspath(__file__))
WAY = [ # pen order: the L and its long underline; "uqman"; the I with its tail
 [(352,466),(347,640),(334,787),(380,777),(770,751),(1152,717),(1624,685)],
 [(490,612),(483,657),(490,671),(518,650),(527,622),(521,643),(550,657),(597,637),(618,612),(611,597),(562,635),(604,605),(597,640),(583,707),(583,767),(586,887),(596,929),(640,887),(658,823),(625,762),(565,715),(554,706),(557,719),(585,702),(594,691),(602,705),(640,658),(648,640),(648,665),(667,706),(669,660),(695,607),(703,648),(752,589),(765,654),(777,645),(822,603),(829,588),(823,582),(775,643),(782,668),(807,643),(827,597),(831,628),(873,578),(878,638),(929,567),(932,647),(941,684),(1040,562)],
 [(1017,633),(1035,565),(1070,480),(1138,345),(1183,235),(1138,345),(1100,480),(1066,610),(1042,727),(1012,900),(1007,1025),(1020,900),(1044,727),(1062,632),(1117,505),(1152,531),(1170,519),(1277,473)]]
cost = lambda x, y: 1 + ((255 - min(255, px[x, y] * 1.05)) / 40) ** 2
def snap(p):
    x0, y0 = p; return max(((x, y) for x in range(x0 - 7, x0 + 8) for y in range(y0 - 7, y0 + 8)), key=lambda q: px[q] - 2.5 * math.dist(q, p))
def walk(a, b):
    pad = 26; x0, x1, y0, y1 = min(a[0], b[0]) - pad, max(a[0], b[0]) + pad, min(a[1], b[1]) - pad, max(a[1], b[1]) + pad
    D, P, Q = {a: 0}, {}, [(0, a)]
    while Q:
        d, u = heapq.heappop(Q)
        if u == b: break
        if d > D[u]: continue
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                v = (u[0] + i, u[1] + j)
                if (i or j) and x0 <= v[0] <= x1 and y0 <= v[1] <= y1 and 0 <= v[0] < W and 0 <= v[1] < H:
                    n = d + cost(*v) * math.hypot(i, j)
                    if n < D.get(v, 1e18): D[v] = n; P[v] = u; heapq.heappush(Q, (n, v))
    out = [b]
    while out[-1] != a: out.append(P[out[-1]])
    return out[::-1]
def even(p, step):
    out = [p[0]]; left = step
    for a, b in zip(p, p[1:]):
        d = math.dist(a, b); t = 0
        while d - t >= left: t += left; out.append((a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d)); left = step
        left -= d - t
    if math.dist(out[-1], p[-1]) > step * .3: out.append(p[-1])
    return out
def soft(p, s):
    r = int(s * 3); k = [math.exp(-i * i / 2 / s / s) for i in range(-r, r + 1)]; n = len(p); out = []
    for i in range(n):
        m = min(r, i, n - 1 - i); w = k[r - m:r + m + 1]; t = sum(w); out.append(tuple(sum(p[i + j][c] * w[j + m] for j in range(-m, m + 1)) / t for c in (0, 1)))
    return out
strokes = []
for i, way in enumerate(WAY):
    q = [snap(p) for p in way]; path = [q[0]]
    for a, b in zip(q, q[1:]): path += walk(a, b)[1:]
    strokes.append(soft(even(path, 2), [9, 2.6, 5][i]))
x0 = min(x for s in strokes for x, _ in s); y0 = min(y for s in strokes for _, y in s); strokes = [[(round(x - x0, 1), round(y - y0, 1)) for x, y in s] for s in strokes]
w, h = max(x for s in strokes for x, _ in s), max(y for s in strokes for _, y in s); json.dump({'w': w, 'h': h, 'strokes': strokes}, open(f'{here}/signature.json', 'w'))
def svg(p, n=6): # quadratic through midpoints of every nth point
    q = p[::n] + ([p[-1]] if (len(p) - 1) % n else []); d = f'M{q[0][0]:.0f} {q[0][1]:.0f}'
    for a, b in zip(q[1:-1], q[2:]): d += f'Q{a[0]:.0f} {a[1]:.0f} {(a[0]+b[0])/2:.0f} {(a[1]+b[1])/2:.0f}'
    return d + f'L{q[-1][0]:.0f} {q[-1][1]:.0f}'
ds = [svg(s, n) for s, n in zip(strokes, (14, 4, 8))]; m = 16
open(f'{here}/signature.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-m} {-m} {w+2*m:.0f} {h+2*m:.0f}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">' + ''.join(f'<path d="{d}"/>' for d in ds) + '</svg>')
S = 2; from PIL import ImageDraw
o = Image.new('RGB', (int(w * 1) + 40, int(h) + 40), '#080C0A'); g = ImageDraw.Draw(o)
for s, c in zip(strokes, ('#2FA47C', '#fff', '#e0b060')): g.line([(x + 20, y + 20) for x, y in s], fill=c, width=5, joint='curve')
o.save(f'{here}/check.png'); print(w, h, [len(s) for s in strokes], os.path.getsize(f'{here}/signature.svg'))
