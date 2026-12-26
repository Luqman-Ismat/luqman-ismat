# Shared by bg_build.py and bg_projects.py: the landing scene's materials (from round-3/frame2/blender/jali.py), boxes, lamps, and the frame loop.
import bpy, math, os, sys, time
from mathutils import Vector
def start(): bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); return m, t, t.nodes.new('ShaderNodeOutputMaterial')
def N(t, k, **kw):
    n = t.nodes.new(k)
    for i, v in kw.items():
        if i.startswith('_'): setattr(n, i[1:], v)
        else: n.inputs[i.replace('_', ' ')].default_value = v
    return n
def ramp(t, fac, stops):
    r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for i, (p, c) in enumerate(stops): e[i].position = p; e[i].color = (*c, 1)
    t.links.new(fac, r.inputs[0]); return r
def coords(t, moving):
    """World position for things that stay put. Moving parts carry their own coordinates, shifted per object, so the veins do not swim."""
    if not moving: return N(t, 'ShaderNodeNewGeometry').outputs['Position']
    a = N(t, 'ShaderNodeAttribute', _attribute_type='OBJECT', _attribute_name='seat'); v = N(t, 'ShaderNodeVectorMath', _operation='ADD')
    t.links.new(N(t, 'ShaderNodeTexCoord').outputs['Object'], v.inputs[0]); t.links.new(a.outputs['Vector'], v.inputs[1]); return v.outputs[0]
def fade(t, o, shader):
    """Moving parts dissolve in: transparent mixed with the shader by the object's own 'show' value."""
    a = N(t, 'ShaderNodeAttribute', _attribute_type='OBJECT', _attribute_name='show'); x = N(t, 'ShaderNodeMixShader')
    t.links.new(a.outputs['Fac'], x.inputs[0]); t.links.new(N(t, 'ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); t.links.new(shader, x.inputs[2]); t.links.new(x.outputs[0], o.inputs[0])
def stone(name, base, vein, r0, r1, scale=1., joints=False, veinpos=(.47, .5, .53), moving=False):
    m, t, o = mat(name); L = t.links.new; P = coords(t, moving); p = N(t, 'ShaderNodeBsdfPrincipled')
    warp = N(t, 'ShaderNodeTexNoise', Scale=.9 * scale, Detail=6., Roughness=.6); L(P, warp.inputs['Vector'])
    mix = N(t, 'ShaderNodeVectorMath', _operation='MULTIPLY_ADD'); L(warp.outputs['Color'], mix.inputs[0]); mix.inputs[1].default_value = (1.7,) * 3; L(P, mix.inputs[2])
    v = N(t, 'ShaderNodeTexNoise', Scale=.55 * scale, Detail=9., Roughness=.55); L(mix.outputs[0], v.inputs['Vector'])
    col = ramp(t, v.outputs['Fac'], [(0, base), (veinpos[0], base), (veinpos[1], vein), (veinpos[2], base), (1, tuple(x * .8 for x in base))]).outputs[0]
    fine = N(t, 'ShaderNodeTexNoise', Scale=14. * scale, Detail=8., Roughness=.65); L(P, fine.inputs['Vector'])
    mr = N(t, 'ShaderNodeMapRange', From_Min=.3, From_Max=.7, To_Min=r0, To_Max=r1); L(fine.outputs['Fac'], mr.inputs['Value']); L(mr.outputs[0], p.inputs['Roughness'])
    bump = N(t, 'ShaderNodeBump', Strength=.06, Distance=.01); L(fine.outputs['Fac'], bump.inputs['Height'])
    if joints:
        b = N(t, 'ShaderNodeTexBrick', _offset=.5, Scale=1., Mortar_Size=.004, Mortar_Smooth=.1, Brick_Width=1.8, Row_Height=.9); L(P, b.inputs['Vector'])
        mx = N(t, 'ShaderNodeMix', _data_type='RGBA'); L(b.outputs['Fac'], mx.inputs[0]); L(col, mx.inputs[6]); mx.inputs[7].default_value = (*[x * .45 for x in base], 1); col = mx.outputs[2]
        b2 = N(t, 'ShaderNodeBump', Strength=.5, Distance=.004, _invert=True); L(b.outputs['Fac'], b2.inputs['Height']); L(bump.outputs[0], b2.inputs['Normal']); bump = b2
    L(col, p.inputs['Base Color']); L(bump.outputs[0], p.inputs['Normal'])
    if moving: fade(t, o, p.outputs[0])
    else: L(p.outputs[0], o.inputs[0])
    return m
def metal(name, col, r0, r1):
    m, t, o = mat(name); L = t.links.new; p = N(t, 'ShaderNodeBsdfPrincipled', Metallic=1.); p.inputs['Base Color'].default_value = (*col, 1)
    n = N(t, 'ShaderNodeTexNoise', Scale=9., Detail=10., Roughness=.7); L(coords(t, False), n.inputs['Vector'])
    mr = N(t, 'ShaderNodeMapRange', From_Min=.35, From_Max=.65, To_Min=r0, To_Max=r1); L(n.outputs['Fac'], mr.inputs['Value']); L(mr.outputs[0], p.inputs['Roughness']); L(p.outputs[0], o.inputs[0]); return m
def materials(D, moving=False):
    if D: return dict(floor=stone('floor', (.012, .024, .017), (.05, .085, .06), .10, .34, joints=True), wall=stone('wall', (.020, .034, .026), (.05, .08, .058), .38, .62, .8),
                      screen=stone('screen', (.022, .034, .027), (.05, .07, .055), .28, .5, 3., moving=moving), metal=metal('worn steel', (.44, .43, .39), .22, .55))
    return dict(floor=stone('floor', (.84, .85, .84), (.56, .59, .58), .10, .28, joints=True), wall=stone('wall', (.86, .87, .86), (.70, .73, .72), .4, .6, .7),
                screen=stone('screen', (.86, .87, .86), (.70, .73, .72), .3, .5, 2.5, moving=moving), metal=metal('gold', (.62, .46, .22), .2, .4))
def boxmesh(verts, faces, s, c=(0, 0, 0), turn=0.):
    """Add a box to vert/face lists; turn is about X."""
    x, y, z = [k / 2 for k in s]; n = len(verts); a, b = math.cos(turn), math.sin(turn)
    verts += [(c[0] + i, c[1] + j * a - k * b, c[2] + j * b + k * a) for i in (-x, x) for j in (-y, y) for k in (-z, z)]
    faces += [tuple(n + q for q in f) for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
def add(name, me, loc=(0, 0, 0), bev=0):
    ob = bpy.data.objects.new(name, me); ob.location = loc; bpy.context.scene.collection.objects.link(ob)
    if bev: b = ob.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2
    return ob
def mesh(name, v, f, m): me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(m); return me
def box(name, c, s, m, bev=0): v, f = [], []; boxmesh(v, f, s); return add(name, mesh(name, v, f, m), c, bev)
def aim(ob, d): ob.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
def lamp(kind, name, e, col, loc=(0, 0, 0), dir=None, **k):
    l = bpy.data.lights.new(name, kind); l.energy = e; l.color = col
    for i, x in k.items(): setattr(l, i, x)
    ob = bpy.data.objects.new(name, l); ob.location = loc; bpy.context.scene.collection.objects.link(ob)
    if dir: aim(ob, dir)
    return ob
def ease(x): x = max(0., min(1., x)); return x * x * x * (x * (6 * x - 15) + 10)
def render(pose, D, out, frames, spp, w=1600, h=900, exposure=None, bounces=6):
    """Cycles on the CPU with the landing's settings: one fixed seed, denoised, AgX."""
    S = bpy.context.scene; r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; r.threads_mode = 'FIXED'; r.threads = 10
    c.samples = spp; c.seed = 7; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'FAST'
    c.max_bounces = bounces; c.volume_bounces = 1; c.transparent_max_bounces = 10; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.use_persistent_data = False; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = exposure if exposure is not None else (-.5 if D else 1.)
    if 'half' in sys.argv: r.resolution_percentage = 50            # quick look
    os.makedirs(out, exist_ok=True)
    for f in frames:
        p = f'{out}/{f:04d}.png'
        if os.path.exists(p): continue
        t0 = time.time(); pose(f); r.filepath = p; bpy.ops.render.render(write_still=True); print(f'FRAME {f} {time.time() - t0:.1f}s', flush=True)
def frames(s): return [int(x) for x in s.split(',')] if ',' in s else list(range(int(s.split('-')[0]), int(s.split('-')[-1]) + 1))
