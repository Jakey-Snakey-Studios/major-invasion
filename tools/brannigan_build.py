# Builds a live-3D fighter for Knuckle Row: one GLB (decimated mesh, Mixamo skeleton, in-place moves) plus
# a JSON of per-frame screen bounds (15 fps) that the game logic uses for reach, impact and the flaming tip.
# args: CHAR (Mixamo .fbx with skin, or a .blend holding a mixamorig armature + mesh) MXDIR OUTGLB OUTJSON CLIPS TRIS
# CLIPS: [[game, mixamo_file, start, end(-1=all), loop, pinz]] in 30 fps source frames
import bpy, sys, math, json, os
import numpy as np
from mathutils import Vector, Matrix, Euler
a = sys.argv[sys.argv.index('--') + 1:]
CHAR, MXDIR, OUTGLB, OUTJSON, CLIPS, TRIS = a[0], a[1], a[2], a[3], json.loads(open(a[4]).read() if a[4].endswith('.json') else a[4]), int(a[5])
TEX = int(a[6]) if len(a) > 6 else 1024
PXM, PITCH, YAW = 81.0, 13.0, 70.0          # game px per metre, camera look-down, turn toward camera (90 = side-on)
if CHAR.endswith('.blend'):
    bpy.ops.wm.open_mainfile(filepath=CHAR)
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=CHAR)
sc = bpy.context.scene
A = next(o for o in sc.objects if o.type == 'ARMATURE')
MS = [o for o in sc.objects if o.type == 'MESH' and (o.parent == A or any(m.type == 'ARMATURE' for m in o.modifiers))]
for o in list(sc.objects):
    if o is not A and o not in MS: bpy.data.objects.remove(o)
if A.animation_data: A.animation_data.action = None
for act in list(bpy.data.actions): bpy.data.actions.remove(act)
A.data.pose_position = 'POSE'
for pb in A.pose.bones:
    pb.rotation_mode = 'QUATERNION'; pb.location = (0, 0, 0); pb.rotation_quaternion = (1, 0, 0, 0); pb.scale = (1, 1, 1)
# decimate to the triangle budget (weights survive a collapse)
tot = sum(len(m.data.polygons) for m in MS)
for m in MS:
    bpy.context.view_layer.objects.active = m
    if tot > TRIS:
        d = m.modifiers.new('dec', 'DECIMATE'); d.ratio = TRIS / tot
        while m.modifiers[0] != d: bpy.ops.object.modifier_move_up(modifier='dec')
        bpy.ops.object.modifier_apply(modifier='dec')
print('TRIS', tot, '->', sum(len(m.data.polygons) for m in MS), flush=True)
for im in bpy.data.images:
    if im.size[0] > TEX: im.scale(TEX, TEX)
hips = next(b for b in A.pose.bones if b.name.endswith('Hips'))
bpy.context.view_layer.update()
rest_head = A.matrix_world @ hips.head
mwi = A.matrix_world.inverted().to_3x3()
# projection to game pixels, facing right
R = Matrix.Rotation(math.radians(YAW), 3, 'Z')
cr = Euler((math.radians(90 - PITCH), 0, 0)).to_matrix()
RIGHT, UP = cr @ Vector((1, 0, 0)), cr @ Vector((0, 1, 0))
meta = {'px': PXM, 'pitch': PITCH, 'yaw': YAW, 'clips': {}}
bones = list(A.pose.bones)
for spec in CLIPS:
    game, src, s0, s1, loop, pinz = spec[:6]; travel = len(spec) > 6 and spec[6]
    before = set(bpy.data.objects); acts_before = set(bpy.data.actions)
    bpy.ops.import_scene.fbx(filepath=src if os.path.isabs(src) else os.path.join(MXDIR, src + '.fbx'))
    new = [o for o in bpy.data.objects if o not in before]
    srcA = next(o for o in new if o.type == 'ARMATURE')
    # other Mixamo downloads name their bones mixamorig9: etc; renaming the bones renames the action's channels too
    import re
    pre = re.match(r'(mixamorig\d*:)', hips.name).group(1) if ':' in hips.name else ''
    for bn in srcA.data.bones:
        nn = re.sub(r'^mixamorig\d*:', pre, bn.name)
        if nn != bn.name: bn.name = nn
    act = srcA.animation_data.action
    for o in new:
        if o is not srcA: bpy.data.objects.remove(o)
    f0, f1 = [int(x) for x in act.frame_range]
    s1 = f1 if s1 < 0 else min(s1, f1)
    A.animation_data_create(); A.animation_data.action = None
    # retarget by each bone's change from its own rest pose (armature space), so differing bone rolls don't twist limbs;
    # bones keep the wearer's lengths, the hips travel scaled by hip height
    order = sorted(bones, key=lambda p: len(p.parent_recursive))
    sh = srcA.pose.bones.get(hips.name)
    k = hips.bone.matrix_local.translation.y / max(1e-6, sh.bone.matrix_local.translation.y)
    poses = []; y0 = None
    for fr in range(s0, s1 + 1):
        sc.frame_set(fr); bpy.context.view_layer.update()
        Mt, q = {}, {}
        for pb in order:
            sb = srcA.pose.bones.get(pb.name); rest = pb.bone.matrix_local
            par = pb.parent
            rel = (par.bone.matrix_local.inverted() @ rest) if par else rest
            base = (Mt[par.name] @ rel) if par else rel.copy()
            if sb:
                # A-pose wearer, T-pose source: first turn this bone so it points like the source's rest bone
                ty = rest.to_3x3().col[1].normalized(); sy = sb.bone.matrix_local.to_3x3().col[1].normalized()
                C = ty.rotation_difference(sy).to_matrix()
                Rm = (sb.matrix.to_3x3() @ sb.bone.matrix_local.to_3x3().inverted()) @ C @ rest.to_3x3()
            else:
                Rm = base.to_3x3()
            M = Rm.to_4x4(); M.translation = base.translation
            if pb.name == hips.name:
                T = sb.matrix.translation * k
                if y0 is None: y0 = T.y
                if not travel: T.x, T.z = rest.translation.x, rest.translation.z
                if pinz: T.y = y0
                M.translation = T
            Mt[pb.name] = M
            basis = (rel.inverted() @ Mt[par.name].inverted() @ M) if par else (rest.inverted() @ M)
            q[pb.name] = basis.to_quaternion()
            if pb.name == hips.name: loc = basis.to_translation()
        poses.append((q, loc))
    bpy.data.objects.remove(srcA)
    na = bpy.data.actions.new(game); A.animation_data.action = na
    prevq = {}
    for i, (q, loc) in enumerate(poses):
        for pb in bones:
            qq = q[pb.name].copy()
            if pb.name in prevq: qq.make_compatible(prevq[pb.name])
            prevq[pb.name] = qq
            pb.rotation_quaternion = qq; pb.keyframe_insert('rotation_quaternion', frame=i)
        hips.location = loc; hips.keyframe_insert('location', frame=i)
    na.use_fake_user = True
    for x in list(bpy.data.actions):
        if x not in acts_before and x is not na: bpy.data.actions.remove(x)
    # screen bounds every second frame (15 fps), as the sprite atlases had
    fr_meta = []
    for i in range(0, len(poses), 2):
        sc.frame_set(i); bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        xs, ys = [], []
        for m in MS:
            ev = m.evaluated_get(dg); me = ev.to_mesh(); mw = np.array(ev.matrix_world)
            co = np.empty(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
            w = co @ mw[:3, :3].T + mw[:3, 3]; w = w @ np.array(R).T
            xs.append(w @ np.array(RIGHT) * PXM); ys.append(-(w @ np.array(UP)) * PXM)
            ev.to_mesh_clear()
        xs = np.concatenate(xs); ys = np.concatenate(ys); j = int(xs.argmax())
        xs0, xs1, ys0, ys1, tip = xs.min(), xs.max(), ys.min(), ys.max(), (xs[j], ys[j])
        fr_meta.append([0, 0, *[int(round(float(v))) for v in (xs1 - xs0, ys1 - ys0, xs0, ys0, tip[0], tip[1])]])
    meta['clips'][game] = {'fps': 15, 'loop': bool(loop), 'dur': round((len(poses) - 1) / 30, 4), 'f': fr_meta}
    print('CLIP', game, len(poses), flush=True)
A.animation_data.action = None
for pb in bones: pb.location = (0, 0, 0); pb.rotation_quaternion = (1, 0, 0, 0)
# NLA strips so every action exports
for act in bpy.data.actions:
    tr = A.animation_data.nla_tracks.new(); tr.name = act.name; st = tr.strips.new(act.name, 0, act); tr.mute = True
bpy.ops.object.select_all(action='DESELECT')
A.select_set(True)
for m in MS: m.select_set(True)
bpy.context.view_layer.objects.active = A
kw = dict(filepath=OUTGLB, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='NLA_TRACKS',
          export_force_sampling=True, export_image_format='JPEG', export_yup=True, export_def_bones=True, export_skins=True,
          export_morph=False, export_anim_single_armature=True, export_optimize_animation_size=True, export_lights=False, export_cameras=False)
for _ in range(8):
    try: bpy.ops.export_scene.gltf(**kw); break
    except TypeError as e:
        bad = [k for k in list(kw) if k in str(e)]
        if not bad: raise
        print('drop', bad); [kw.pop(k) for k in bad]
json.dump(meta, open(OUTJSON, 'w'), separators=(',', ':'))
print('ALLDONE', os.path.getsize(OUTGLB), flush=True)
