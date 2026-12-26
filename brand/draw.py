# The signature, redrawn from the traced one: same build (tall L whose foot becomes the underline, linked "uqman", the long I with its flick), with even slant, open loops and pen pressure.
# python3 draw.py  ->  signature.json (points with width, for Blender), signature.svg (filled shape), mark.html (inline mark with the pen mask), check.png
import json, math, os
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
M = lambda *p: [(x - 46, y + 4) for x, y in p]   # everything after the q, moved up to it
P = [ # pen order, through points
 [(78,196),(62,310),(44,425),(28,515),(30,545),(66,549),(185,533),(420,512),(700,487),(980,458),(1290,424)],
 [(158,352),(144,394),(144,428),(166,436),(194,408),(216,358),(206,400),(210,430),(232,424),(256,392),(286,356),(318,346),
  (292,344),(262,372),(252,408),(266,426),(292,406),(324,350),(307,430),(286,540),(264,652),(264,700),(292,702),(326,644),(338,562),(322,494),(298,456),(310,446),(334,418),*M((402,360),(414,362),(408,396),(398,430),
  (418,386),(448,346),(462,350),(456,386),(448,420),(468,376),(500,336),(514,342),(508,376),(504,408),(522,410),(556,376),(600,334),(618,330),
  (590,328),(560,356),(552,392),(568,404),(594,380),(624,330),(612,374),(618,398),(642,382),(672,332),(684,328),(678,362),(670,398),(690,354),(724,312),(738,318),(732,352),(734,382),(760,372),(806,322))],
 [*M((786,408),(806,330),(856,210),(926,70),(962,10),(964,22),(930,120),(880,290),(830,500),(792,680),(778,762),(786,756),(812,640),(850,470),(890,340),(918,284),(930,286),(944,308),(972,308),(1030,278),(1160,222))]]
def spline(p, n=26): # centripetal Catmull-Rom
    p = [(2*p[0][0]-p[1][0], 2*p[0][1]-p[1][1]), *p, (2*p[-1][0]-p[-2][0], 2*p[-1][1]-p[-2][1])]; out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        t0 = 0; t1 = t0 + math.dist(a, b) ** .5; t2 = t1 + math.dist(b, c) ** .5; t3 = t2 + math.dist(c, d) ** .5
        L = lambda u, v, s, e, t: tuple(((e - t) * i + (t - s) * j) / (e - s) for i, j in zip(u, v))
        for k in range(n):
            t = t1 + (t2 - t1) * k / n; A, B, C = L(a, b, t0, t1, t), L(b, c, t1, t2, t), L(c, d, t2, t3, t); out.append(L(L(A, B, t0, t2, t), L(B, C, t1, t3, t), t1, t2, t))
    return out + [p[-2]]
def even(p, step=2.):
    out = [p[0]]; left = step
    for a, b in zip(p, p[1:]):
        d = math.dist(a, b); t = 0
        while d - t >= left: t += left; out.append((a[0] + (b[0]-a[0]) * t / d, a[1] + (b[1]-a[1]) * t / d)); left = step
        left -= d - t
    return out
def soft(v, s):
    r = int(s * 3); k = [math.exp(-i*i/2/s/s) for i in range(-r, r + 1)]; n = len(v); out = []
    for i in range(n): m = min(r, i, n - 1 - i); w = k[r-m:r+m+1]; out.append(tuple(sum(v[i+j][c] * w[j+m] for j in range(-m, m + 1)) / sum(w) for c in range(len(v[0]))))
    return out
S = []
for i, p in enumerate(P):
    q = soft(even(spline(p)), (5, 3.2, 5)[i]); n = len(q); w = []
    for j in range(n):
        a, b = q[max(0, j - 2)], q[min(n - 1, j + 2)]; d = math.dist(a, b) or 1; dy = (b[1] - a[1]) / d; w.append((5.2 + 9.5 * max(0, dy) ** 1.4 + (3.2 if i == 0 and dy < .2 else 0),))   # down strokes press, up strokes lift
    w = [x[0] for x in soft(w, 9)]; e = (26, 14, 30)[i], (190, 34, 95)[i]                                                                  # taper in and out
    w = [x * (.25 + .75 * min(1, j / e[0]) ** .7) * (.10 + .90 * min(1, (n - 1 - j) / e[1]) ** .8) for j, x in enumerate(w)]; S.append([(x, y, z) for (x, y), z in zip(q, w)])
x0, y0 = min(p[0] for s in S for p in s), min(p[1] for s in S for p in s); S = [[(round(x - x0, 1), round(y - y0, 1), round(z, 2)) for x, y, z in s] for s in S]
W, H = max(p[0] for s in S for p in s), max(p[1] for s in S for p in s); json.dump({'w': W, 'h': H, 'strokes': S}, open(here + '/signature.json', 'w'))
def shape(s, grow=0):
    L, R = [], []
    for j, (x, y, w) in enumerate(s):
        if j % 3 and j != len(s) - 1: continue
        a, b = s[max(0, j - 2)], s[min(len(s) - 1, j + 2)]; d = math.dist(a[:2], b[:2]) or 1; nx, ny = -(b[1] - a[1]) / d, (b[0] - a[0]) / d; h = w / 2 + grow; L.append((x + nx * h, y + ny * h)); R.append((x - nx * h, y - ny * h))
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in L + R[::-1]) + 'Z'
line = lambda s: 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y, _ in s[::5] + s[-1:]); vb = f'-20 -20 {W+40:.0f} {H+40:.0f}'
open(here + '/signature.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="currentColor">' + ''.join(f'<path d="{shape(s)}"/>' for s in S) + '</svg>')
open(here + '/mark.html', 'w').write(f'<svg class="sig" viewBox="{vb}" aria-hidden="true">' + ''.join(f'<mask id="pen{i}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="{W+40:.0f}" height="{H+40:.0f}"><path class="pen" pathLength="1" d="{line(s)}"/></mask>' for i, s in enumerate(S)) + ''.join(f'<g mask="url(#pen{i})"><path class="ink" d="{shape(s)}"/></g>' for i, s in enumerate(S)) + '</svg>')
def draw(k, grow=0):
    o = Image.new('L', (int((W + 80) * k * 3), int((H + 80) * k * 3)), 0); g = ImageDraw.Draw(o)
    for s in S:
        for x, y, w in s: r = (w / 2 + grow) * k * 3; g.ellipse([(x + 40) * k * 3 - r, (y + 40) * k * 3 - r, (x + 40) * k * 3 + r, (y + 40) * k * 3 + r], fill=255)
    return o.resize((o.width // 3, o.height // 3), Image.LANCZOS)
a = draw(1); b = draw(.085, 5.5); o = Image.new('RGB', a.size, '#080C0A'); o.paste((243, 246, 244), (0, 0), a); o.paste((243, 246, 244), (20, 20), b); o.save(here + '/check.png'); print(W, H, os.path.getsize(here + '/mark.html'))
