# The career film: one wall of dark steel plates, one pipe run, six stops. The camera travels along it.
# bl -b --factory-startup -P blender/plant.py -- <outdir> <frames: 0,90 or 0-539> <samples> [half | quarter] [save] [mid] [loop0..loop5: frames 0-119 of the resting loop at that stop]
# Stops: 0 signature, 1 process, 2 piping, 3 tracking, 4 decisions, 5 tools. Frames: 0..INTRO-1 the signature is drawn, then LEG frames from stop to stop.
import bpy, sys, os, math, random, json, time
from mathutils import Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from bg_common import *
a = sys.argv[sys.argv.index('--') + 1:]; LOOP = next((int(x[4:]) for x in a[3:] if x.startswith('loop')), None); LN = 120; OUT, FR = a[0], frames(a[1]); SPP = int(a[2]) if len(a) > 2 else 12
INTRO, LEG, GAP, STOPS = 105, 84, 8.6, 6; LAST = INTRO + LEG * (STOPS - 1) - 1; X = [i * GAP for i in range(STOPS)]
S = start(); M = materials(True); ST, WL, STEEL = M['screen'], M['wall'], M['metal']; DULL = metal('dull', (.20, .22, .20), .38, .6); BR = metal('brass', (.55, .40, .18), .25, .45); POL = metal('polished', (.86, .90, .86), .24, .40)
IN = stone('inside', (.035, .055, .043), (.06, .09, .07), .3, .5, 3.); RO, RI, ZP = .40, .31, -.35
rnd = random.Random(10); V3 = Vector

# ---------- solids
def shell(name, path, r0, r1, m, a0=0., a1=2 * math.pi, n=48, cap=None, inner=None):
    n *= 3; full = a1 - a0 > 6.28; k = n if full else n + 1; v, f, mi = [], [], []
    for c, t in path:
        t = V3(t).normalized(); s = V3((0, 1, 0)); u = s.cross(t)
        for r in (r1, r0):
            for i in range(k): q = a0 + (a1 - a0) * i / n; v.append(tuple(V3(c) + (u * math.cos(q) + s * math.sin(q)) * r))
    P = len(path); ix = lambda p, g, i: p * 2 * k + g * k + (i % k)
    for p in range(P - 1):
        for i in range(n):
            f.append((ix(p, 0, i), ix(p, 0, i + 1), ix(p + 1, 0, i + 1), ix(p + 1, 0, i))); mi.append(0)
            f.append((ix(p, 1, i), ix(p + 1, 1, i), ix(p + 1, 1, i + 1), ix(p, 1, i + 1))); mi.append(2)
        if not full:
            for i in (0, n): f.append((ix(p, 0, i), ix(p + 1, 0, i), ix(p + 1, 1, i), ix(p, 1, i))); mi.append(1)
    for p in (0, P - 1):
        for i in range(n): f.append((ix(p, 0, i), ix(p, 1, i), ix(p, 1, i + 1), ix(p, 0, i + 1))); mi.append(1)
    me = mesh(name, v, f, m); me.materials.append(cap or m); me.materials.append(inner or IN)
    for p, x in zip(me.polygons, mi): p.material_index = x
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(35)); return add(name, me)
def basis(axis): ax = V3(axis).normalized(); s = ax.orthogonal().normalized(); return ax, s, ax.cross(s)
def lathe(name, prof, m, loc, axis, n=48):
    n = n * 3 if n > 12 else n
    ax, s, u = basis(axis); v = [tuple(ax * h + (s * math.cos(2 * math.pi * i / n) + u * math.sin(2 * math.pi * i / n)) * r) for h, r in prof for i in range(n)]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)] + [tuple(range(n))[::-1], tuple((len(prof) - 1) * n + i for i in range(n))]
    me = mesh(name, v, f, m); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(35)); return add(name, me, loc)
def ring(name, R, r, m, loc, axis, n=64, k=12):
    n, k = n * 3, 20
    ax, s, u = basis(axis); v = []
    for i in range(n):
        d = s * math.cos(2 * math.pi * i / n) + u * math.sin(2 * math.pi * i / n); v += [tuple(d * (R + r * math.cos(2 * math.pi * j / k)) + ax * r * math.sin(2 * math.pi * j / k)) for j in range(k)]
    f = [(i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)]; me = mesh(name, v, f, m); me.shade_smooth(); return add(name, me, loc)
def flange(c, axis, two=True, r=RO, bolts=8):
    ax, s0, u = basis(axis); c = V3(c); h = .055 * min(1, r / .3); R = r * 1.42
    for s in ((-1, 1) if two else (1,)): lathe('flange', [(-h / 2, r + .01), (-h / 2, R), (-h / 2 + .008, R + .01), (h / 2 - .008, R + .01), (h / 2, R), (h / 2, r + .01)], DULL, c + ax * s * (h / 2 + .006), axis)
    ring('gasket', R + .004, .008, BR, c, axis)
    for i in range(bolts): q = 2 * math.pi * (i + .5) / bolts; b = min(1, r / .3); lathe('bolt', [(-.10 * b, .026 * b), (-.085 * b, .034 * b), (.085 * b, .034 * b), (.10 * b, .026 * b)], DULL, c + (s0 * math.cos(q) + u * math.sin(q)) * (r * 1.23), axis, 6)
def tube(name, pts, r, m, cap=True, res=6): # a round bar along points, as a curve, so it can be drawn on
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = cap; cu.materials.append(m)
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    sp.use_smooth = True; ob = bpy.data.objects.new(name, cu); S.collection.objects.link(ob); return ob
def hrun(x0, x1, r=RO, m=ST, y=0, z=ZP): return shell('run', [((x0, y, z), (1, 0, 0)), ((x1, y, z), (1, 0, 0))], r * .78, r, m, cap=BR)
def bend(c, r, R, d0, d1, m=ST, n=64): # quarter bend that starts at c heading d0 and leaves heading d1
    c, d0, d1 = V3(c), V3(d0), V3(d1); o = c + d1 * R; pts = []
    for i in range(n + 1): q = math.pi / 2 * i / n; pts.append((tuple(o - d1 * R * math.cos(q) + d0 * R * math.sin(q)), tuple(d0 * math.cos(q) + d1 * math.sin(q))))
    shell('bend', pts, r * .78, r, m); return V3(pts[-1][0])
def wheel(c, axis, R=.36, spin=0.):
    ax, s0, u0 = basis(axis); e = bpy.data.objects.new('spin', None); e.location = c; S.collection.objects.link(e); k = R / .36; parts = [ring('wheel', R, .030 * k, DULL, (0, 0, 0), ax), lathe('hub', [(-.05 * k, .07 * k), (.06 * k, .07 * k)], BR, (0, 0, 0), ax)]
    for i in range(5): q = 2 * math.pi * i / 5 + .3; parts.append(lathe('spoke', [(.05 * k, .017 * k), (.35 * k, .015 * k)], DULL, (0, 0, 0), s0 * math.cos(q) + u0 * math.sin(q), 10))
    for p in parts: p.parent = e
    e.rotation_mode = 'AXIS_ANGLE'; e.rotation_axis_angle = (spin, *ax); return e, ax
def valve(c, along, out, r=RO, R=.36):
    c, UP, O = V3(c), V3(along), V3(out).normalized(); k = r / .40; flange(c - UP * .42 * k, UP, r=r); flange(c + UP * .42 * k, UP, r=r)
    lathe('body', [(h * k, q * k) for h, q in [(-.36, .42), (-.24, .45), (-.12, .53), (0, .56), (.12, .53), (.24, .45), (.36, .42)]], ST, c, UP)
    lathe('bonnet', [(h * k, q * k) for h, q in [(.40, .30), (.62, .24), (.62, .33), (.69, .33), (.69, .15), (.82, .11), (.84, .05), (1.0, .05)]], DULL, c, O); ring('seal', .325 * k, .010, BR, c + O * .655 * k, O); return wheel(c + O * .95 * k, O, R)
def gauge(c, base=None, r=.28): # face toward the viewer; returns the needle
    c = V3(c); ax = V3((-.06, -1, .05)).normalized(); s = V3((0, 0, 1)).cross(-ax).normalized(); u = (-ax).cross(s).normalized(); s = -s; k = r / .28
    if base is not None: lathe('stem', [(0, .10 * k), (.06, .095 * k), (.07, .05 * k), (c.z - base - r + .02, .045 * k)], DULL, (c.x, c.y, base), (0, 0, 1)); lathe('nut', [(c.z - base - r - .13 * k, .072 * k), (c.z - base - r - .05 * k, .072 * k)], BR, (c.x, c.y, base), (0, 0, 1), 6)
    lathe('case', [(-.09, r - .03), (-.07, r), (.05, r), (.065, r - .012), (.065, r - .03), (.045, r - .034)], DULL, c, ax, 64); lathe('face', [(.03, r - .03), (.047, r - .03)], ST, c, ax, 64); ring('bezel', r - .008, .012 * k, BR, c + ax * .062, ax)
    at = lambda q: s * math.sin(q) + u * math.cos(q)
    for i in range(13):
        q = math.radians(-120 + 20 * i); big = i % 3 == 0; d = at(q); w = s * math.cos(q) - u * math.sin(q); l0, l1, t = (.17 if big else .19) * k, .22 * k, (.0055 if big else .003) * k
        me = mesh('tick', [tuple(d * l + w * e * t + ax * .049) for l, e in ((l0, -1), (l0, 1), (l1, 1), (l1, -1))], [(0, 1, 2, 3)], BR); add('tick', me, c)
    nd = add('needle', mesh('needle', [(-.009 * k, 0, -.05 * k), (.009 * k, 0, -.05 * k), (.003 * k, 0, .20 * k), (-.003 * k, 0, .20 * k)], [(0, 1, 2, 3)], BR), c + ax * .054); lathe('pin', [(.047, .02 * k), (.06, .016 * k)], BR, c, ax, 24); return nd, Matrix((s, -ax, u)).transposed()
def needle(g, deg): nd, B = g; nd.rotation_euler = (B @ Matrix.Rotation(math.radians(deg), 3, 'Y')).to_euler()
def glow(name, col, strength, curved=True): # its own light; 'lit' on the object sets how much
    m, t, o = mat(name); at = N(t, 'ShaderNodeAttribute', _attribute_type='OBJECT', _attribute_name='lit'); mu = N(t, 'ShaderNodeMath', _operation='MULTIPLY'); mu.inputs[1].default_value = strength; t.links.new(at.outputs['Fac'], mu.inputs[0])
    p = N(t, 'ShaderNodeBsdfPrincipled', Roughness=.16); p.inputs['Base Color'].default_value = (*[c * .10 for c in col], 1); p.inputs['Emission Color'].default_value = (*col, 1); lw = N(t, 'ShaderNodeLayerWeight', Blend=.35); mr = N(t, 'ShaderNodeMapRange', From_Min=0., From_Max=.7, To_Min=1.3, To_Max=.12); t.links.new(lw.outputs['Facing'], mr.inputs['Value']); m2 = N(t, 'ShaderNodeMath', _operation='MULTIPLY'); t.links.new(mu.outputs[0], m2.inputs[0]); t.links.new(mr.outputs[0], m2.inputs[1]); p.inputs['Specular IOR Level'].default_value = .5 if curved else .06; t.links.new((m2 if curved else mu).outputs[0], p.inputs['Emission Strength']); t.links.new(p.outputs[0], o.inputs[0]); return m
CLOCK = []
def running(name, col, strength): # light that runs along x
    m, t, o = mat(name); L = t.links.new; e = N(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); ck = N(t, 'ShaderNodeValue'); CLOCK.append(ck.outputs[0]); x = N(t, 'ShaderNodeSeparateXYZ'); L(coords(t, False), x.inputs[0]); rn = N(t, 'ShaderNodeObjectInfo')
    a_ = N(t, 'ShaderNodeMath', _operation='MULTIPLY_ADD'); L(x.outputs[0], a_.inputs[0]); a_.inputs[1].default_value = 1.1; L(rn.outputs['Random'], a_.inputs[2]); b_ = N(t, 'ShaderNodeMath', _operation='SUBTRACT'); L(a_.outputs[0], b_.inputs[0]); L(ck.outputs[0], b_.inputs[1]); f = N(t, 'ShaderNodeMath', _operation='FRACT'); L(b_.outputs[0], f.inputs[0])
    c = ramp(t, f.outputs[0], [(0, (.10,) * 3), (.45, (.16,) * 3), (.80, (1,) * 3), (.88, (.5,) * 3), (1, (.10,) * 3)]); at = N(t, 'ShaderNodeAttribute', _attribute_type='OBJECT', _attribute_name='lit'); mu = N(t, 'ShaderNodeMath', _operation='MULTIPLY'); L(c.outputs[0], mu.inputs[0]); L(at.outputs['Fac'], mu.inputs[1]); m2 = N(t, 'ShaderNodeMath', _operation='MULTIPLY'); L(mu.outputs[0], m2.inputs[0]); m2.inputs[1].default_value = strength; L(m2.outputs[0], e.inputs[1]); L(e.outputs[0], o.inputs[0]); return m
def lit(ob, v): ob['lit'] = float(v); ob.update_tag()
GLASS, t_, o_ = mat('glass'); g_ = N(t_, 'ShaderNodeBsdfGlossy', Roughness=.12); g_.inputs[0].default_value = (.8, 1, .9, 1); f_ = N(t_, 'ShaderNodeFresnel', IOR=1.5); x_ = N(t_, 'ShaderNodeMixShader'); t_.links.new(f_.outputs[0], x_.inputs[0]); t_.links.new(N(t_, 'ShaderNodeBsdfTransparent').outputs[0], x_.inputs[1]); t_.links.new(g_.outputs[0], x_.inputs[2]); t_.links.new(x_.outputs[0], o_.inputs[0])
LIQ = glow('liquid', (.02, .42, .13), .5); LAMP = glow('lamp', (.03, .55, .17), 1.0); AMB = glow('white', (.92, 1., .90), 1.5); TRACE = glow('trace', (.10, .85, .32), 1.0, False); FLOW = running('flow', (.10, .85, .32), 4.2); BUB = glow('bubble', (.45, 1., .62), .9)
# the wall: big dark plates with fine seams, no veins. WALL_KIND picks the finish: steel (brushed, blackened) or cast (fine honed concrete)
def plate(kind):
    m, t, o = mat('wall2'); L = t.links.new; p = N(t, 'ShaderNodeBsdfPrincipled'); P = coords(t, False); st = N(t, 'ShaderNodeVectorMath', _operation='MULTIPLY'); L(P, st.inputs[0])
    st.inputs[1].default_value = (.5, 1, 38) if kind == 'steel' else (1, 1, 1)
    fine = N(t, 'ShaderNodeTexNoise', Scale=3. if kind == 'steel' else 26., Detail=6., Roughness=.6); L(st.outputs[0], fine.inputs['Vector']); big = N(t, 'ShaderNodeTexNoise', Scale=.35, Detail=3., Roughness=.5); L(P, big.inputs['Vector'])
    a, b = ((.050, .085, .066), (.075, .115, .092)) if kind == 'steel' else ((.014, .025, .019), (.022, .037, .028))
    L(ramp(t, big.outputs['Fac'], [(.3, a), (.7, b)]).outputs[0], p.inputs['Base Color']); p.inputs['Metallic'].default_value = .85 if kind == 'steel' else 0
    mr = N(t, 'ShaderNodeMapRange', From_Min=.3, From_Max=.7, To_Min=.44 if kind == 'steel' else .5, To_Max=.55 if kind == 'steel' else .66); L(fine.outputs['Fac'], mr.inputs['Value']); L(mr.outputs[0], p.inputs['Roughness'])
    bump = N(t, 'ShaderNodeBump', Strength=.05 if kind == 'steel' else .10, Distance=.01); L(fine.outputs['Fac'], bump.inputs['Height']); L(bump.outputs[0], p.inputs['Normal']); L(p.outputs[0], o.inputs[0]); return m
WALL = plate(os.environ.get('WALL_KIND', 'steel')); box('back', (GAP * 2.5, 1.36, 0), (GAP * 9, .2, 16), metal('seam', (.01, .015, .012), .6, .7))
PW, PH = GAP, 4.3   # one plate per stop, so the seams fall between the stops
for i in range(-2, 9):
    for k in range(-1, 2): box('plate', (i * PW, 1.20, k * PH + .25), (PW - .028, .1, PH - .028), WALL, .014)

# ---------- 0. The signature: a polished bar on the wall. Its long underline runs on and becomes the pipe
sig = json.load(open(HERE + '/../brand/signature.json')); K = 6.7 / sig['w']; ox, oz = X[0] - 3.05, 2.72; SIG = []
for i, st in enumerate(sig['strokes']):
    p = [(ox + x * K, .72 - (.10, .22, .34)[i] + .05 * math.sin(j / 60), oz - y * K) for j, (x, y, w) in enumerate(st)][::2]; wd = [w * K * .96 for _, _, w in st][::2]
    if i == 0: # run the underline on, down to the middle of the pipe
        e, q = V3(p[-1]), V3(p[-9]); d = (e - q).normalized(); T = V3((X[0] + 5.35, 0, ZP)); L = (T - e).length
        for k in range(1, 61): h = k / 60; p.append(tuple(e * (2*h**3 - 3*h**2 + 1) + d * L * (h**3 - 2*h**2 + h) + T * (3*h**2 - 2*h**3) + V3((1, 0, 0)) * L * (h**3 - h**2)))
    ob = tube('sig', p, 1., POL)
    if i == 0: wd = [w if j < 60 else max(w, .036) for j, w in enumerate(wd)] + [.036 + .012 * k / 60 for k in range(1, 61)]
    for q, w in zip(ob.data.splines[0].points, wd): q.radius = w
    SIG.append(ob)
n0 = len(sig['strokes'][0]) // 2; SHARE = [(0, .34), (.30, .72), (.70, 1)]; UND = n0 / (n0 + 60)
lathe('reducer', [(-.42, .05), (-.36, .09), (0, RO), (.02, RO)], DULL, (X[0] + 5.75, 0, ZP), (1, 0, 0)); flange((X[0] + 5.83, 0, ZP), (1, 0, 0))

# ---------- the run between stops
hrun(X[0] + 5.83, X[2] + 1.0)
for x in (X[1] - .75,): flange((x, 0, ZP), (1, 0, 0))
# ---------- 1. Process: a drum on the line, a sight glass with a level, a gauge and the line out
c1 = V3((X[1] + 1.55, .02, 1.42)); dome = [(.90 + .52 * math.sin(q), .02 + .68 * math.cos(q)) for q in (math.pi / 2 * i / 28 for i in range(29))]; prof = [(-h, r_) for h, r_ in dome[::-1]] + dome
lathe('drum', prof, ST, c1, (1, 0, 0), 72)
for s in (-.90, .90): ring('seam', .702, .012, BR, c1 + V3((s, 0, 0)), (1, 0, 0), 80)
for s in (-.62, .62):
    lathe('leg', [(0, .15), (.36, .15)], DULL, c1 + V3((s, 0, -1.04)), (0, 0, 1)); flange(c1 + V3((s, 0, -.80)), (0, 0, 1), r=.15, bolts=6); lathe('neck', [(0, .15), (.5, .15)], ST, (c1.x + s, 0, ZP + .30), (0, 0, 1)); lathe('boss', [(.30, .24), (.42, .22), (.46, .16)], DULL, (c1.x + s, 0, ZP), (0, 0, 1))
gx = c1 + V3((.10, -.80, 0)); lathe('sight', [(-.46, .075), (.46, .075)], GLASS, gx, (0, 0, 1), 32); LV1 = lathe('level', [(0, .056), (.90, .056)], LIQ, gx + V3((0, 0, -.45)), (0, 0, 1), 24)
for z in (-.50, .50): lathe('sg', [(-.05, .11), (.05, .11)], BR, gx + V3((0, 0, z)), (0, 0, 1), 6); lathe('sga', [(0, .045), (.42, .045)], DULL, gx + V3((0, 0, z)), (0, 1, 0), 20)
for q in (-.12, .12): lathe('rod', [(-.5, .012), (.5, .012)], BR, gx + V3((q, 0, 0)), (0, 0, 1), 10)
G1 = gauge((c1.x - .72, 0, 2.62), c1.z + .68); lathe('noz', [(0, .17), (.5, .17)], ST, c1 + V3((.62, 0, .62)), (0, 0, 1)); flange(c1 + V3((.62, 0, 1.10)), (0, 0, 1), r=.17, bolts=6); shell('up', [((c1.x + .62, 0, c1.z + 1.12), (0, 0, 1)), ((c1.x + .62, 0, 8), (0, 0, 1))], .13, .17, ST)
def bubbles(x, y, z, R, H, n, seed): # small ones rising in a glass; returns a mover
    q = random.Random(seed); out = []
    for _ in range(n):
        rr = q.uniform(.10, .24) * R; bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=rr); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(BUB); o.visible_shadow = False; lit(o, 1); an = q.uniform(math.pi * 1.15, math.pi * 1.85); out.append((o, q.random(), an, q.choice((1, 1, 2)), q.uniform(0, 6.28)))
    def move(c, level): # c: clock in rises, level: 0..1 of H
        for o, s0, an, sp, ph in out:
            k = (s0 + c * sp) % 1; h = k * H; o.location = (x + R * .80 * math.cos(an) + .06 * R * math.sin(k * 25 + ph), y - R * .92, z + h); o.hide_render = h > H * level - .03; o.scale = (.6 + .5 * k,) * 3
    return move
BV = bubbles(gx.x, gx.y, gx.z - .45, .056, .90, 9, 3)
W1 = valve((X[1] - 1.75, 0, ZP), (1, 0, 0), (0, -.55, 1))

# ---------- 2. Piping: the cutaway, two gauges, up the elbow, over the top and back down
xc0, xc1, xe = X[2] + 1.0, X[2] + 2.1, X[2] + 2.55; shell('cut', [((xc0, 0, ZP), (1, 0, 0)), ((xc1, 0, ZP), (1, 0, 0))], RI, RO, ST, math.radians(10), math.radians(248), cap=BR); hrun(xc1, xe); flange((xe, 0, ZP), (1, 0, 0)); flange((X[2] - .55, 0, ZP), (1, 0, 0))
G2, G3 = gauge((X[2] + .55, 0, ZP + .93), ZP + RO - .03), gauge((X[2] + 2.2, 0, ZP + .93), ZP + RO - .03)
p = bend((xe, 0, ZP), RO, .74, (1, 0, 0), (0, 0, 1)); W2 = valve((p.x, 0, 1.45), (0, 0, 1), (-.25, -1, .12)); shell('rise', [((p.x, 0, p.z), (0, 0, 1)), ((p.x, 0, 2.55), (0, 0, 1))], RI, RO, ST); q = bend((p.x, 0, 2.55), RO, .74, (0, 0, 1), (1, 0, 0)); hrun(q.x, q.x + .8, z=q.z); q2 = bend((q.x + .8, 0, q.z), RO, .74, (1, 0, 0), (0, 0, -1)); flange((q.x + .1, 0, q.z), (1, 0, 0)); shell('drop', [((q2.x, 0, q2.z), (0, 0, -1)), ((q2.x, 0, ZP + .74), (0, 0, -1))], RI, RO, ST); q3 = bend((q2.x, 0, ZP + .74), RO, .74, (0, 0, -1), (1, 0, 0)); flange((q2.x, 0, 1.2), (0, 0, 1)); hrun(q3.x, X[4] - .4)
flow = [] # threads of flow in the cutaway
for i in range(24):
    an, r = rnd.uniform(0, 6.28), .25 * math.sqrt(rnd.random()); ph, am = rnd.uniform(0, 6), rnd.uniform(.004, .014)
    ob = tube('thread', [(xc0 - .25 + 1.6 * j / 40, r * math.cos(an) + am * math.sin(2.2 * j * .1 + ph), ZP + r * math.sin(an) + am * math.cos(1.7 * j * .1 + ph)) for j in range(41)], .0045 if i % 4 else .008, FLOW, res=3); ob.visible_shadow = False; lit(ob, .5); flow.append((ob, rnd.random()))

# ---------- 3. Tracking: a bank of glass tubes on the wall. The levels climb and draw an S-curve
flange((X[3] - 1.4, 0, ZP), (1, 0, 0)); NT = 11; tubes = []; TB = []; x0 = X[3] - .55; tz0, tz1 = .52, 2.75
hrun(x0 - .35, x0 + .40 * NT + .02, r=.11, m=DULL, y=0, z=tz0 - .12); hrun(x0 - .35, x0 + .40 * NT + .02, r=.075, m=DULL, y=0, z=tz1 + .10); lathe('riser', [(0, .11), (tz0 - .12 - ZP, .11)], ST, (x0 - .1, 0, ZP), (0, 0, 1)); flange((x0 - .1, 0, .16), (0, 0, 1), r=.11, bolts=6)
for i in range(NT):
    x = x0 + .22 + .40 * i; lathe('glass', [(0, .092), (tz1 - tz0, .092)], GLASS, (x, 0, tz0), (0, 0, 1), 32); f = i / (NT - 1); s = .10 + .84 / (1 + math.exp(-9 * (f - .5)))
    tubes.append((lathe('liq', [(0, .072), (tz1 - tz0 - .04, .072)], LIQ, (x, 0, tz0 + .02), (0, 0, 1), 24), s, i))
    TB.append(bubbles(x, 0, tz0 + .02, .072, tz1 - tz0 - .04, 6, 40 + i))
    for z in (tz0 - .02, tz1 + .02): lathe('nut', [(-.05, .125), (.05, .125)], BR, (x, 0, z), (0, 0, 1), 6)
for k in range(5): z = tz0 + (tz1 - tz0) * (k + .5) / 5; lathe('rule', [(0, .007), (.40 * NT, .007)], BR, (x0, .16, z), (1, 0, 0), 8)

# ---------- 4. Decisions: a five by five lamp panel, every lamp a choice, the ones that matter lit. The line splits after it
px, pz = X[4] + 1.55, 1.48; box('plate', (px, .55, pz), (3.05, .16, 2.75), ST, .03); cells = []
box('frame1', (px, .50, pz + 1.40), (3.2, .3, .07), DULL, .015); box('frame2', (px, .50, pz - 1.40), (3.2, .3, .07), DULL, .015)
for s in (-1, 1): box('frame3', (px + s * 1.565, .50, pz), (.07, .3, 2.8), DULL, .015)
for r in range(5):
    for c in range(5):
        p = (px + (c - 2) * .56, .44, pz + (r - 2) * .50); risk = (r + 1) * (c + 1); hot = risk >= 20; on = risk >= 12
        ring('bez', .165, .022, BR if on else DULL, V3(p) + V3((0, -.03, 0)), (0, -1, 0), 40); lens = lathe('lens', [(0, .15), (.04, .148), (.075, .125), (.098, .08), (.105, .02)], AMB if hot else LAMP, p, (0, -1, 0), 36); cells.append((lens, 1. if hot else .85 if on else .045, risk))
        for s in (-1, 1): lathe('scr', [(0, .018), (.02, .015)], DULL, (p[0] + s * .24, .47, p[2] + .21), (0, -1, 0), 8)
tube('conduit', [(px, .42, pz - 1.4), (px, .38, .0), (px, .1, ZP)], .05, DULL)
# manifold: one line in, four out
hrun(X[4] - .4, X[5] - 2.2); flange((X[4] - .4, 0, ZP), (1, 0, 0)); W4 = valve((X[4] + 4.0, 0, ZP), (1, 0, 0), (0, -.5, 1))
# ---------- 5. Tools: a steel cabinet with three lit screens fed by the line
flange((X[5] - 2.2, 0, ZP), (1, 0, 0)); hrun(X[5] - 2.2, X[5] + 8); traces = []; LINES = []
SCR = glow('screen', (.01, .07, .035), .28, False); cx, cz = X[5] + 1.6, 1.55; box('cab', (cx, .42, cz), (4.5, .5, 2.7), ST, .05); box('capt', (cx, .40, cz + 1.38), (4.6, .6, .07), DULL, .02); box('capb', (cx, .40, cz - 1.38), (4.6, .6, .07), DULL, .02)
def screen(x, z, w, h, lines):
    box('bz', (x, .16, z), (w + .16, .10, h + .16), DULL, .03); b = box('sc', (x, .125, z), (w, .06, h), SCR, .02); lit(b, 1)
    ring_ = [(-w/2-.02, -h/2-.02), (w/2+.02, -h/2-.02), (w/2+.02, h/2+.02), (-w/2-.02, h/2+.02), (-w/2-.02, -h/2-.02)]; tube('trim', [(x + i, .108, z + j) for i, j in ring_], .008, BR)
    for p, r, d in lines: o = tube('tr', [(x + i * w / 2, .088, z + j * h / 2) for i, j in p], r, TRACE); lit(o, 1); traces.append((o, d)); LINES.append((o, p, x, z, w, h))
sc = lambda f, n=80: [(-.86 + 1.72 * i / n, f(i / n)) for i in range(n + 1)]
grid = lambda n, m: [([(-.86, -.8 + 1.6 * k / n), (.86, -.8 + 1.6 * k / n)], .0022, 0) for k in range(n + 1)] + [([(-.86 + 1.72 * k / m, -.8), (-.86 + 1.72 * k / m, .8)], .0022, 0) for k in range(m + 1)]
screen(cx - .98, cz, 2.0, 1.9, grid(4, 5) + [(sc(lambda t: -.72 + 1.3 * t ** 1.9), .011, .1), (sc(lambda t: -.72 + .75 * t ** 1.5), .007, .25)])   # a pressure drop curve
screen(cx + 1.12, cz + .50, 1.75, .88, [([(-.8, .62 - .42 * k), (-.8 + w, .62 - .42 * k)], .012, .15 + .12 * k) for k, w in enumerate((1.5, .95, 1.25, .6))])     # lines of code
screen(cx + 1.12, cz - .52, 1.75, .88, [(sc(lambda t: .55 * math.sin(t * 19) * math.exp(-2.2 * t) - .1, 140), .009, .3), ([(-.86, -.1), (.86, -.1)], .002, 0)])     # a signal settling
def runner(line): # a point of light that runs along a plotted line
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=.030); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(AMB); lit(o, 1); return o, line
CURVES = [l for l in LINES if len(l[1]) > 20]; CODE = [l for l in LINES if l[0].data.bevel_depth > .0115]; WAVE = CURVES[-1]; DOTS = [runner(CURVES[0]), runner(CURVES[1])]
G5 = gauge((X[5] - 1.35, 0, ZP + .93), ZP + RO - .03)
for i, dx in enumerate((-1.7, -.6, .6, 1.7)): lathe('feed', [(0, .09), (.62, .09)], ST, (cx + dx, 0, ZP + .1), (0, 0, 1)); flange((cx + dx, 0, ZP + .50), (0, 0, 1), r=.09, bolts=6); lathe('b', [(.30, .17), (.42, .15), (.45, .10)], DULL, (cx + dx, 0, ZP), (0, 0, 1))

# ---------- light rides with the camera, as on the Labs pipe
key = lamp('AREA', 'key', 330, (.80, 1, .72), (0, -3.2, 4.4), (.40, .74, -1.05), size=1.); fill = lamp('AREA', 'fill', 190, (.45, .9, .6), (0, -5.5, .4), (-.45, 1, -.05), size=3); glint = lamp('AREA', 'glint', 0, (.95, 1, .96), (0, -2.6, 2.2), (0, 1, -.35), size=.5); rim = lamp('AREA', 'rim', 90, (1, .93, .72), (0, -1.2, 5.2), (-.25, .35, -1), size=.7)
face = lamp('AREA', 'face', 420, (.93, 1, .95), (.6, -6.5, 5.5), (-.05, 1, -.62), size=2.2)
only = bpy.data.collections.new('only steel'); [only.objects.link(o_) for o_ in SIG]; glint.light_linking.receiver_collection = only   # the travelling glint touches the signature, not the wall
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.35, .8, .5, 1); bg.inputs[1].default_value = .09
cam = bpy.data.cameras.new('c'); cam.lens = 38; co = add('c', cam); S.camera = co
soft = lambda x: (lambda v: v * v * (3 - 2 * v))(max(0., min(1., x)))
EYE = [(.10, -10.9, 1.0, .36, .80), (.35, -8.3, 1.55, .55, 1.30), (.35, -8.3, 1.25, 1.0, .82), (.25, -8.2, 1.35, .75, 1.30), (.25, -8.0, 1.35, .75, 1.10), (.35, -7.9, 1.45, .70, 1.10)] # per stop: eye x, y, z and look x, z, from the stop's x
TAU = 2 * math.pi
def pose(n, u=0.):
    U = lambda k, p=0.: math.sin(TAU * k * u + p) - math.sin(p); quiver = lambda a, p=0.: a * (.55 * U(1, p) + .22 * U(3, p * 2) + .10 * U(8, p * 3) + .07 * U(13)); clock = max(0, n - INTRO + 1) / LEG * 3 + u * 4
    for c_ in CLOCK: c_.default_value = clock
    t = max(0., n - INTRO + 1) / LEG; i = min(STOPS - 2, int(t)); f = t - i; k = soft(f); A, B = EYE[i], EYE[i + 1]; m = lambda j: A[j] + (B[j] - A[j]) * k; bx = X[i] + GAP * k; arc = math.sin(math.pi * k)
    d = n / INTRO if n < INTRO else 1; push = (1 - soft(d)) * .9 if n < INTRO else 0                                           # the camera eases back while the name is drawn
    co.location = (bx + m(0) - push * .6, m(1) + push * 1.4 - .75 * arc, m(2) + .18 * arc); aim(co, V3((bx + m(3) - push * .6 - .25 * arc, 0, m(4))) - co.location)
    key.location.x, fill.location.x, rim.location.x = bx - .9 + 1.0 * math.sin(t * 2.2), bx + 4.6, bx + 2.6
    key.data.energy = 330 * (.55 + .45 * soft(t * 1.2)); face.data.energy = 420 * (1 - soft(t * 1.3)) * soft(.25 + d * 1.2)
    key.location.x += .55 * U(1); rim.location.x += .5 * U(1, 1.); face.location.x = bx + .6 + 1.5 * U(1)
    glint.location = (bx - 4.2 + 8.4 * soft(u), -2.4, 2.3); glint.data.energy = 160 * math.sin(math.pi * u) ** 2 * (t < .02)
    draw = soft(min(1, d * 1.06))
    for ob, (a0, a1), j in zip(SIG, SHARE, range(3)):
        v = max(0., min(1., (draw - a0) / (a1 - a0))); full = UND if j == 0 else 1; ob.data.bevel_factor_end = max(.0001, v * full if n < INTRO else (full + (1 - full) * soft(f * 2.6) if i == 0 and j == 0 else 1)); ob.hide_render = v <= 0
    at = lambda s, a0=.45, a1=1.: soft((t - s + 1 - a0) / (a1 - a0)); w1, w2, w3, w4, w5 = (at(s) for s in range(1, 6))        # how far each stop has woken
    lv = max(.01, .10 + .58 * w1 + .075 * U(1) * w1 + .012 * U(4)); LV1.scale = (1, 1, lv); lit(LV1, 1); needle(G1, -118 + 150 * w1 + quiver(20)); BV(clock * .5, lv)
    needle(G2, -118 + 196 * w2 + quiver(16, .8)); needle(G3, -118 + 92 * w2 + quiver(26, 2.))
    for ob, r in flow: v = soft((w2 - r * .45) / .55); ob.hide_render = v <= .01; ob.data.bevel_factor_end = max(.001, v * (.55 + .45 * r)); lit(ob, .55)
    for ob, s, j in tubes: v = soft((w3 - j * .045) / .55); z_ = max(.012, s * v + .035 * (U(2, -j * .62)) * min(1, s * 4)); ob.scale = (1, 1, z_); lit(ob, .85); TB[j](clock * .5, z_)
    for ob, v, r in cells: 
        pulse = lambda at, w=.07: math.exp(-((u - at) / w) ** 2) if 0 < u < 1 else 0
        lit(ob, (.03 + (v - .03) * soft((w4 - .55 * (1 - r / 25)) / .4)) * (1 + (.22 * U(2, r) if v > .5 else 0)) + (.50 if v < .5 else .55) * (pulse(.12 + .7 * r / 25) - pulse(0) * 0))
    for ob, d_ in traces: v = soft((w5 - d_) / .6) if d_ else max(.001, soft(w5 * 2)); ob.data.bevel_factor_end = max(.001, v); ob.hide_render = v <= .002
    needle(G5, -118 + 170 * w5 + quiver(18, 1.4))
    o, p, x, z, w, h = WAVE; pts = o.data.splines[0].points
    for q, (i_, _) in zip(pts, p): tt = (i_ + .86) / 1.72; q.co = (x + i_ * w / 2, .088, z + (.55 * math.sin(tt * 19 - TAU * 3 * u) * math.exp(-1.5 * tt) * (1 if u else 1) - .1) * h / 2, 1)
    for k, (o, *_) in enumerate(CODE): # the lines of code are typed again, one after the other
        a0 = .10 + .19 * k
        if u: o.data.bevel_factor_end = max(.001, 1 - soft((u - a0) / .04) + soft((u - a0 - .05) / .15)) if u > a0 else 1; o.hide_render = False
    for k, (o, l) in enumerate(DOTS):
        p, x, z, w, h = l[1:]; v = ((u * (2 if k == 0 else 1)) % 1); j = v * (len(p) - 1); a_, b_ = p[int(j)], p[min(len(p) - 1, int(j) + 1)]; m_ = j % 1; o.location = (x + (a_[0] + (b_[0] - a_[0]) * m_) * w / 2, .078, z + (a_[1] + (b_[1] - a_[1]) * m_) * h / 2); o.hide_render = not u; o.scale = (max(.01, min(1, v * 12, (1 - v) * 12)),) * 3
    for (e, ax), ph in ((W1, 1), (W2, 2), (W4, 4)): e.rotation_axis_angle = ((t - ph) * 1.5 + TAU / 5 * u, *ax)

if 'save' in a: pose(INTRO); bpy.ops.wm.save_as_mainfile(filepath=HERE + '/plant.blend')
r = S.render; r.engine = 'CYCLES'; c = S.cycles; pf = bpy.context.preferences.addons['cycles'].preferences; pf.compute_device_type = 'METAL'; pf.get_devices()
for d in pf.devices: d.use = d.type == 'METAL'
c.device = 'GPU'; c.samples = SPP; c.seed = 7; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'FAST'
c.max_bounces = 4; c.transparent_max_bounces = 10; c.sample_clamp_indirect = 5; c.caustics_reflective = c.caustics_refractive = False; r.use_persistent_data = True; r.use_motion_blur = True; r.motion_blur_shutter = .5; bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
r.resolution_x, r.resolution_y, r.resolution_percentage = 3840, 1800, 25 if 'quarter' in a else 50 if 'half' in a else 100; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'; r.image_settings.compression = 10
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = -.35; os.makedirs(OUT, exist_ok=True)
for f in FR:
    h = .5 if 'mid' in a else 0; p = f"{OUT}/{f:04d}{'_5' if h else ''}.png"   # mid: the pictures between the frames, for 60 a second
    if os.path.exists(p): continue
    t0 = time.time()
    for o in (co, key, fill, rim): o.animation_data_clear()
    for g in (f - 1, f + 1, f):
        pose(INTRO - 1 + LEG * LOOP, ((g % LN) / LN)) if LOOP is not None else pose(g + h)
        for o, ch in ((co, 'location'), (co, 'rotation_euler'), (key, 'location'), (fill, 'location'), (rim, 'location')): o.keyframe_insert(ch, frame=g + 10)
    S.frame_set(f + 10); r.filepath = p; bpy.ops.render.render(write_still=True); print(f'FRAME {f} {time.time() - t0:.1f}s', flush=True)
