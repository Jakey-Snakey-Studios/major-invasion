# Blender pass on Brannigan's guns (background only). Per gun: drop stray parts, join, face the muzzle to +X, real-world
# length, origin at the right-hand grip, decimate where heavy, export GLB (glTF: barrel +X, up +Y) and the hand points.
import bpy, bmesh, sys, os, json, math
from mathutils import Vector, Matrix
D = sys.argv[sys.argv.index('--') + 1]
# source-space points measured from the side views (x along the gun, z up), real length, forward sign
G = {
 'shotgun': dict(real=1.06, fwd=1,  grip=(-0.42, -0.12), muzzle=(1.17, 0.035), fore=0.46, drop=[], dec=None),
 'lmg':     dict(real=1.04, fwd=-1, grip=(197, -5),     muzzle=(-481, 115),   fore=-120, drop=[], dec=0.45, bipod=True),
 'rocket':  dict(real=1.30, fwd=-1, grip=(-0.243, -0.24), muzzle=(-1.35, 0.0), fore=-0.62, drop=['Icosphere'], dec=None, xmin=-2.403, xmax=2.5, zmin=-0.549),
}
ONLY = sys.argv[sys.argv.index('--') + 2:] or None
meta = json.load(open(os.path.join(D, 'mi', 'assets', 'guns', 'guns.json'))) if ONLY else {}
for name, g in G.items():
    if ONLY and name not in ONLY: continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(D, 'guns_src', name, name + '.glb'))
    bpy.context.view_layer.update()
    ms = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name not in g['drop']]
    for o in ms:   # world coordinates straight into the vertex data (the frame the points were measured in)
        o.data = o.data.copy(); o.data.transform(o.matrix_world)
    for o in ms: o.parent = None; o.matrix_world = Matrix.Identity(4)
    for o in list(bpy.context.scene.objects):
        if o not in ms: bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    _x = [v.co for v in o.data.vertices]; print('EXTENT', name, [round(max(v[i] for v in _x) - min(v[i] for v in _x), 3) for i in range(3)], flush=True)
    if g.get('xmin') is not None:   # match the probe's frame: long axis on x with the measured lopsided bounds
        best = None
        for R in (Matrix.Rotation(math.pi / 2, 4, 'Y'), Matrix.Rotation(-math.pi / 2, 4, 'Y'), Matrix.Identity(4)):
            xs = [(R @ v.co).x for v in o.data.vertices]; err = abs(min(xs) - g['xmin']) + abs(max(xs) - g['xmax'])
            if best is None or err < best[0]: best = (err, R)
        o.data.transform(best[1]); o.data.update()
        vs_ = [v.co for v in o.data.vertices]; d = Vector((g['xmin'] - min(v.x for v in vs_), 0, g['zmin'] - min(v.z for v in vs_)))
        o.data.transform(Matrix.Translation(d)); o.data.update(); print('FIX', name, round(best[0], 3), [round(x, 3) for x in d], flush=True)
    if g.get('bipod'):   # fold the bipod away: delete the legs hanging under the barrel
        bm = bmesh.new(); bm.from_mesh(o.data)
        kill = [v for v in bm.verts if v.co.z < -25 and -345 < v.co.x < -270]
        bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(o.data); bm.free()
    gx, gz = g['grip']; mx_, mz_ = g['muzzle']; f = g['fwd']
    L0 = abs(mx_ - gx)   # grip to muzzle in source units
    xs = [v.co.x for v in o.data.vertices]; full = max(xs) - min(xs)
    s = g['real'] / full
    # move the grip to the origin, flip so the muzzle is +X, scale to real size
    M = Matrix.Scale(s, 4) @ (Matrix.Rotation(math.pi, 4, 'Z') if f < 0 else Matrix.Identity(4)) @ Matrix.Translation((-gx, 0, -gz))
    o.data.transform(M); o.data.update()
    if g['dec']:
        m = o.modifiers.new('dec', 'DECIMATE'); m.ratio = g['dec']; bpy.ops.object.modifier_apply(modifier='dec')
    # weighted normals keep the hard-surface shading clean after the cut
    try:
        o.modifiers.new('wn', 'WEIGHTED_NORMAL'); bpy.ops.object.modifier_apply(modifier='wn')
    except Exception as e: print('WN skip', e)
    for mat in o.data.materials:
        if mat and mat.use_nodes:
            b = next((n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
            if b and not b.inputs['Alpha'].is_linked: b.inputs['Alpha'].default_value = 1.0
            try: mat.blend_method = 'OPAQUE'
            except Exception: pass
    tris = sum(len(p.vertices) - 2 for p in o.data.polygons)
    vs = [v.co for v in o.data.vertices]; lo = min(v.x for v in vs); hi = max(v.x for v in vs)
    muz = ((mx_ - gx) * f * s, (mz_ - gz) * s); fore = (g['fore'] - gx) * f * s
    meta[name] = {'real': True, 'len': round(hi - lo, 3), 'back': round(lo, 3), 'muzzle': [round(muz[0], 3), 0, round(muz[1], 3)], 'fore': round(fore, 3), 'tris': tris}
    print('PASS', name, meta[name], flush=True)
    out = os.path.join(D, 'mi', 'assets', 'guns', 'gun_' + name + '.glb')
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=False, export_yup=True, export_image_format='JPEG')
    # check render: side view with the grip origin marked
    sc = bpy.context.scene
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = (hi - lo) * 1.1; cam.location = ((hi + lo) / 2, -4, 0); cam.rotation_euler = (math.radians(90), 0, 0)
    mk = bpy.data.objects.new('grip', None); mk.empty_display_type = 'SPHERE'; sc.collection.objects.link(mk)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.012, location=(0, -0.2, 0)); bpy.ops.mesh.primitive_uv_sphere_add(radius=0.012, location=(fore, -0.2, 0)); bpy.ops.mesh.primitive_uv_sphere_add(radius=0.012, location=(muz[0], -0.2, muz[1]))
    Ld = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); Ld.data.energy = 3; Ld.rotation_euler = (math.radians(55), 0, math.radians(25)); sc.collection.objects.link(Ld)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[0].default_value = (0.7, 0.7, 0.7, 1)
    try: sc.render.engine = 'BLENDER_EEVEE_NEXT'
    except TypeError: sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y = 900, 300; sc.render.filepath = os.path.join(D, 'guns_src', name + '_pass.png'); bpy.ops.render.render(write_still=True)
json.dump(meta, open(os.path.join(D, 'mi', 'assets', 'guns', 'guns.json'), 'w'), indent=1)
print('PASSDONE', flush=True)
