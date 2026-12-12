// The level: Hollis & 9th, a night crossroads. Static props are merged per material at load (bake);
// collision is a list of rotated boxes plus a 1 m nav grid with a flow field toward the player.
import { THREE, S, TOUCH, ARENA, rnd, clamp, PBR, tex, glowTex, load, opt, _v, _m4, CLOCK } from './core.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FX, explosion, flash } from './fx.js';
import { snd } from './audio.js';

export const W = { boxes: [], cars: [], bars: [], fires: [], lamps: [], spawns: [], props: [], lampP: [], hydP: [], dirty: true };
const STATIC = new THREE.Group(); S.add(STATIC);
const RW = 6, SW = 9, E = ARENA + 0.5;

// ---------- collision: rotated boxes ----------
// h = height (>= 0.9 stops bullets), obj = owner (car, barrier) for damage
export function addBox(cx, cz, hx, hz, ry = 0, h = 1.2, obj = null) { const b = { cx, cz, hx, hz, c: Math.cos(ry), s: Math.sin(ry), h, obj, on: true }; W.boxes.push(b); W.dirty = true; return b }
function boxOf(o, pad = 0.05, h = null, obj = null) { o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o); return addBox((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, (b.max.x - b.min.x) / 2 + pad, (b.max.z - b.min.z) / 2 + pad, 0, h ?? (b.max.y - b.min.y), obj) }
// push a circle out of every box it overlaps
export function collide(p, r) {
  for (const b of W.boxes) { if (!b.on) continue;
    const dx = p.x - b.cx, dz = p.z - b.cz; if (Math.abs(dx) > b.hx + b.hz + r + 1 && Math.abs(dz) > b.hx + b.hz + r + 1) continue;
    const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
    const qx = clamp(lx, -b.hx, b.hx), qz = clamp(lz, -b.hz, b.hz); let ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez);
    if (d >= r) continue;
    if (d < 1e-4) { const px = b.hx - Math.abs(lx), pz = b.hz - Math.abs(lz); if (px < pz) { ex = Math.sign(lx) || 1; ez = 0; d = 0; qx; } else { ex = 0; ez = Math.sign(lz) || 1 } const push = (px < pz ? px : pz) + r; const wx = ex * push, wz = ez * push; p.x += wx * b.c + wz * b.s; p.z += -wx * b.s + wz * b.c; continue }
    const k = (r - d) / d; const wx = ex * k, wz = ez * k; p.x += wx * b.c + wz * b.s; p.z += -wx * b.s + wz * b.c;
  }
  p.x = clamp(p.x, -ARENA + 0.6, ARENA - 0.6); p.z = clamp(p.z, -ARENA + 0.6, ARENA - 0.6);
}
// first cover box a ray (x,z -> dir) hits within len at shot height; returns {t, box} or null
export function rayCover(x, z, dx, dz, len, y = 1.1) {
  let best = null, bt = len;
  for (const b of W.boxes) { if (!b.on || b.h < y * 0.82) continue;
    const ox = x - b.cx, oz = z - b.cz; if (ox * ox + oz * oz > (len + b.hx + b.hz) ** 2) continue;
    const lx = ox * b.c - oz * b.s, lz = ox * b.s + oz * b.c, ldx = dx * b.c - dz * b.s, ldz = dx * b.s + dz * b.c;
    let t0 = 0, t1 = bt;
    for (const [o, d, h] of [[lx, ldx, b.hx], [lz, ldz, b.hz]]) { if (Math.abs(d) < 1e-6) { if (o < -h || o > h) { t0 = 1; t1 = 0 } continue } let a = (-h - o) / d, c = (h - o) / d; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c) }
    if (t0 <= t1 && t0 < bt) { bt = t0; best = b }
  }
  return best ? { t: bt, box: best } : null;
}
export const los = (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz); return !rayCover(ax, az, dx / d, dz / d, d, 1.2) };

// ---------- nav grid and flow field (1 m cells, BFS from the player) ----------
const N = ARENA * 2, BLOCK = new Uint8Array(N * N), DIST = new Float32Array(N * N), Q = new Int32Array(N * N);
const cell = (x, z) => clamp(Math.floor(x + ARENA), 0, N - 1) + clamp(Math.floor(z + ARENA), 0, N - 1) * N;
function rebuildBlock() {
  BLOCK.fill(0);
  for (const b of W.boxes) { if (!b.on) continue; const R = Math.hypot(b.hx, b.hz) + 0.5;
    for (let z = Math.floor(b.cz - R); z <= Math.ceil(b.cz + R); z++) for (let x = Math.floor(b.cx - R); x <= Math.ceil(b.cx + R); x++) {
      if (x < -ARENA || x >= ARENA || z < -ARENA || z >= ARENA) continue;
      const ox = x + 0.5 - b.cx, oz = z + 0.5 - b.cz, lx = ox * b.c - oz * b.s, lz = ox * b.s + oz * b.c;
      if (Math.abs(lx) < b.hx + 0.35 && Math.abs(lz) < b.hz + 0.35) BLOCK[cell(x + 0.5, z + 0.5)] = 1 } }
  W.dirty = false;
}
let flowAt = -1;
export function flow(px, pz) {
  if (W.dirty) rebuildBlock();
  DIST.fill(1e9); let h = 0, t = 0; const s = cell(px, pz); DIST[s] = 0; Q[t++] = s;
  while (h < t) { const c = Q[h++], cx = c % N, cz = (c / N) | 0, d = DIST[c];
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= N || z >= N) continue;
      const n = x + z * N; if (BLOCK[n]) continue; if (dx && dz && (BLOCK[cx + dx + cz * N] || BLOCK[cx + (cz + dz) * N])) continue;
      const nd = d + (dx && dz ? 1.414 : 1); if (nd < DIST[n]) { DIST[n] = nd; Q[t++] = n } } }
  flowAt = CLOCK.t;
}
// direction to walk from (x,z): toward the lowest-distance neighbour
const OUT = { x: 0, z: 0, d: 0 };
export function flowDir(x, z) {
  const c = cell(x, z), cx = c % N, cz = (c / N) | 0; let best = DIST[c], bx = 0, bz = 0;
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const X = cx + dx, Z = cz + dz; if (X < 0 || Z < 0 || X >= N || Z >= N) continue; const d = DIST[X + Z * N]; if (d < best) { best = d; bx = dx; bz = dz } }
  const l = Math.hypot(bx, bz) || 1; OUT.x = bx / l; OUT.z = bz / l; OUT.d = DIST[c]; return OUT;
}
export const blocked = (x, z) => BLOCK[cell(x, z)] === 1;

// ---------- helpers ----------
function prep(o, cast = true) { o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true } }); return o }
function place(g, x, y, z, ry = 0, s = 1, parent = STATIC) { const o = prep(g.scene.clone(true), false); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); parent.add(o); return o }
function piece(g, name, x, y, z, ry, parent) { const src = g.scene.getObjectByName(name); if (!src) return null; const o = src.clone(true); o.position.set(x, y, z); o.rotation.set(src.rotation.x, src.rotation.y + ry, src.rotation.z); prep(o, false); parent.add(o); return o }
function fitTo(o, len, axis = 'h') { o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), s = b.getSize(_v); const k = len / (axis === 'y' ? s.y : Math.max(s.x, s.z)); o.scale.multiplyScalar(k); o.updateMatrixWorld(true); const b2 = new THREE.Box3().setFromObject(o); o.position.y -= b2.min.y; return o }
const burn = (o, k = 0.3) => o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); if (m.material.color) m.material.color.multiplyScalar(k); if (m.material.emissive) { m.material.emissive.setRGB(0, 0, 0); m.material.emissiveMap = null } m.material.roughness = 0.95; m.material.metalness = 0.1 } });
// fbm noise baked once into a small tiling texture: one fetch per lookup instead of ~36 hashes per pixel
// (the procedural version made the ground shaders fill-rate bound on iPad-class GPUs)
const NOISE = (() => { const N = 256, P = 16, d = new Uint8Array(N * N * 4), L = (o) => { const n = P * o, g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = Math.random(); return { n, g } }, oc = [L(1), L(2), L(4)], w = [0.55, 0.3, 0.15];
  const vn = ({ n, g }, x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = (u, v) => g[((v % n) + n) % n * n + ((u % n) + n) % n];
    return (a(xi, yi) * (1 - sx) + a(xi + 1, yi) * sx) * (1 - sy) + (a(xi, yi + 1) * (1 - sx) + a(xi + 1, yi + 1) * sx) * sy };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; oc.forEach((o, k) => v += vn(o, x / N * o.n, y / N * o.n) * w[k]); const q = (y * N + x) * 4; d[q] = d[q + 1] = d[q + 2] = v * 255; d[q + 3] = 255 }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t })();
const GN = `uniform sampler2D tNoise;float gf(vec2 p){return texture2D(tNoise,p*0.0625).r;}`;
// world-space grime: cracked patches, dark wear and wet puddles that catch the lamps (nothing visibly tiles)
function grime(m, { cracks = null, wet = false, key = 'g', dirt = 0.45, ws = false } = {}) {
  m.onBeforeCompile = sh => { sh.uniforms.tNoise = { value: NOISE }; if (cracks) sh.uniforms.tCr = { value: cracks };
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vGW;\nvoid main() {').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvGW=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying vec3 vGW;' + (cracks ? 'uniform sampler2D tCr;' : '') + GN + '\nvoid main() {')
      .replace('#include <map_fragment>', (ws ? '{vec4 tA=texture2D(map,vGW.xz*0.21),tB2=texture2D(map,vGW.xz*0.053+0.37);diffuseColor*=mix(tA,tB2,0.5);}' : '#include <map_fragment>') + '\nfloat gD=gf(vGW.xz*0.17),gC=gf(vGW.xz*0.05+31.0),gW=gf(vGW.xz*0.07+57.0);' + (cracks ? 'diffuseColor.rgb*=mix(1.0,clamp(texture2D(tCr,vGW.xz*0.12).r*1.6,0.55,1.0),smoothstep(0.58,0.78,gC)*0.7);' : '') + 'diffuseColor.rgb*=1.0-smoothstep(0.35,0.85,gD)*' + dirt.toFixed(2) + ';' + (wet ? 'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.86,0.9,0.98),smoothstep(0.66,0.78,gW));' : ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (wet ? 'roughnessFactor=mix(roughnessFactor,0.16,smoothstep(0.66,0.78,gW));' : '')) };
  m.customProgramCacheKey = () => 'grime_' + key;
}
// merge every static mesh per material, chunked so frustum culling still helps
function bake(root, chunk = 40) {
  // geometry goes into root's local space (baking straight to world space double-moved every live car's body)
  root.updateMatrixWorld(true); const groups = new Map(), drop = [], inv = root.matrixWorld.clone().invert(), _lm = new THREE.Matrix4();
  root.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.userData.dyn || Array.isArray(o.material) || o.material.transparent) return;
    const g0 = o.geometry; g0.computeBoundingBox(); const c = g0.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld);
    let g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const a = g0.attributes[k]; if (!a) continue; const n = a.count, sz = a.itemSize, f = new Float32Array(n * sz);
      for (let i = 0; i < n; i++) { f[i * sz] = a.getX(i); if (sz > 1) f[i * sz + 1] = a.getY(i); if (sz > 2) f[i * sz + 2] = a.getZ(i) } g.setAttribute(k, new THREE.BufferAttribute(f, sz)) }
    if (g0.index) g.setIndex(Array.from(g0.index.array)); g.applyMatrix4(_lm.multiplyMatrices(inv, o.matrixWorld)); if (g.index) g = g.toNonIndexed();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!g.attributes.normal) g.computeVertexNormals();
    const key = o.material.uuid + '|' + o.castShadow + '|' + Math.floor(c.x / chunk) + '|' + Math.floor(c.z / chunk);
    if (!groups.has(key)) groups.set(key, { m: o.material, cast: o.castShadow, gs: [] }); groups.get(key).gs.push(g); drop.push(o) });
  for (const o of drop) o.parent.remove(o);
  for (const { m, cast, gs } of groups.values()) { const g = mergeGeometries(gs, false); if (!g) continue; g.computeBoundingSphere(); const mesh = new THREE.Mesh(g, m); mesh.castShadow = cast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; root.add(mesh) }
}

// ---------- lights ----------
// Art direction (night): world mid-dark (asphalt and brick 15-35% value), the cast lighter with rim light, danger brightest.
// Sodium-amber key from the street lamps, cold blue sky fill, alien green owns every alien threat.
export const PAL = { key: 0xffa858, fill: 0x5f82b4, ground: 0x1c1712, fog: 0x0a1018, danger: 0x5dffa0, zed: 0xff4a2a, hero: 0x9fe8ff, player: [1, 0.86, 0.58] };
export function lights() {
  W.hemi = new THREE.HemisphereLight(PAL.fill, PAL.ground, 1.35); S.add(W.hemi);
  const moon = new THREE.DirectionalLight(PAL.key, 1.35); moon.position.set(-14, 30, 10);
  moon.castShadow = true; moon.shadow.mapSize.setScalar(1024); Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.03;
  S.add(moon, moon.target); W.moon = moon;
  // no image-based lighting: it cost about a third of the frame on iPad-class GPUs and barely reads at night from this camera
  W.hemi.intensity = 1.55;
  // the two nearest fires light the street around them, flickering
  W.fireL = []; for (let i = 0; i < (TOUCH ? 1 : 2); i++) { const l = new THREE.PointLight(0xff7a2a, 0, 14, 1.6); S.add(l); W.fireL.push(l) }
}
export function stepWorld(dt, px, pz) {
  if (W.moon) { W.moon.position.set(px - 14, 30, pz + 10); W.moon.target.position.set(px, 0, pz) }
  // fires: flames and smoke rising, flicker, nearest ones lit
  for (const f of W.fires) { f.t += dt; f.acc += dt;
    if (f.acc > (TOUCH ? 0.11 : 0.06)) { f.acc = 0; const d = Math.hypot(f.x - px, f.z - pz); if (d > 32) continue;
      FX.fire.add({ x: f.x + rnd(-.5, .5) * f.s, y: f.y, z: f.z + rnd(-.4, .4) * f.s, vy: rnd(1.2, 2.4), vx: rnd(-.2, .2), vz: rnd(-.2, .2), life: rnd(0.5, 0.8), s0: rnd(0.8, 1.2) * f.s, s1: 0.3, c: [1, 0.75, 0.45], a0: 0.9, a1: 0, vr: rnd(-1, 1) });
      if (Math.random() < 0.4) FX.smoke.add({ x: f.x, y: f.y + 1, z: f.z, vy: rnd(1, 1.6), vx: rnd(.1, .5), vz: rnd(-.6, -.1), life: rnd(2.5, 3.5), s0: 1, s1: 3.5 * f.s, c: [0.18, 0.17, 0.17], a0: 0.55, a1: 0, fade: 0.2, vr: rnd(-.3, .3) }) } }
  const near = W.fires.slice().sort((a, b) => Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz));
  W.fireL.forEach((l, i) => { const f = near[i]; if (!f) return; l.position.set(f.x, f.y + 1, f.z); l.intensity = (TOUCH ? 7 : 10) * f.s * (0.8 + 0.2 * Math.sin(f.t * 9) * Math.sin(f.t * 5.3)) });
  // burning cars keep burning
  for (const c of W.cars) if (c.dead && c.fireT > 0) c.fireT -= dt;
}

// ---------- destructibles ----------
// cars: shoot or blast them enough and they blow up (big blast that hurts everything near), then burn
export function damageCar(c, dmg, hooks) {
  if (c.dead) return; c.hp -= dmg;
  if (c.hp < c.max * 0.4 && !c.smoking) { c.smoking = true; burn(c.o, 0.72); FX.scorch.add(c.x, c.z, 2.2); W.fires.push({ x: c.x, z: c.z, y: 1.3, t: 0, acc: 0, s: 0.45 }) }
  if (c.hp > 0) return;
  // burnt shell: blackened, glass gone, settled low on its rims and slightly tilted (no mesh deformation)
  c.dead = true; c.o.traverse(m => { if (m.isMesh && m.material && (m.material.transparent || m.material.opacity < 1 || /glass|window/i.test(m.material.name))) m.visible = false });
  c.o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); m.material.color.set(0x5c544c); m.material.roughness = 0.95; m.material.metalness = 0.2; if (m.material.emissive) m.material.emissive.setRGB(0, 0, 0) } }); c.o.position.y -= 0.12; c.o.rotation.z += rnd(-0.06, 0.06); c.o.rotation.x += rnd(-0.04, 0.04); FX.scorch.add(c.x, c.z, 3.2);
  c.box.h = 0.95; explosion(c.x, c.z, 1.35); hooks.blast(c.x, c.z, 6.5, 240, c, true);
  const f = W.fires.find(f => f.x === c.x && f.z === c.z); if (f) f.s = 1.2; else W.fires.push({ x: c.x, z: c.z, y: 1.3, t: 0, acc: 0, s: 1.2 });
}
// ---------- destruction, the XCOM 2 way: pre-made states swapped on damage, never runtime fracture ----------
// Each piece: intact -> damaged -> destroyed. Cover degrades full -> half -> none and the nav grid updates.
// Repeated props are instanced (one draw per material for all of them); a state swap is a matrix and colour change.
// kit(g, n): an InstancedMesh per sub-mesh of a model, so many copies cost a few draws
function kit(g, n, cast = false) {
  const parts = []; g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => { if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, o.material, n); im.castShadow = cast; im.receiveShadow = true; im.userData.local = o.matrixWorld.clone(); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); S.add(im); parts.push(im) });
  const k = { parts, n, M: [], set(i, m) { this.M[i] = m.clone(); for (const im of parts) { _m4.multiplyMatrices(m, im.userData.local); im.setMatrixAt(i, _m4); im.instanceMatrix.needsUpdate = true } },
    color(i, c) { for (const im of parts) { im.setColorAt(i, c); im.instanceColor.needsUpdate = true } } };
  const b = new THREE.Box3().setFromObject(g.scene); k.box = b; return k;
}
const WHITE = new THREE.Color(1, 1, 1), DAMAGED = new THREE.Color(0.62, 0.6, 0.58), RUBBLE = new THREE.Color(0.42, 0.4, 0.38);
const CONC = new THREE.Color(0x6a6660), SANDC = new THREE.Color(0x5a503c), METAL = new THREE.Color(0x3a3c40), GLASS = new THREE.Color(0x7d8a92);
function burst(x, z, n, col, size, power = 1, y = 0.6) {
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), sp = rnd(2, 6) * power;
    FX.chunks.add({ x: x + rnd(-0.5, 0.5), y: rnd(y * 0.5, y * 1.3), z: z + rnd(-0.5, 0.5), vx: Math.cos(a) * sp, vy: rnd(3, 7) * power, vz: Math.sin(a) * sp, s: [rnd(0.25, 0.6) * size, rnd(0.2, 0.45) * size, rnd(0.25, 0.6) * size], col, life: rnd(3, 4.5) }) }
}
function dustCloud(x, z, n, s, col = [0.6, 0.58, 0.55]) { for (let i = 0; i < n; i++) FX.puff.add({ x: x + rnd(-1, 1) * s, y: 0.5, z: z + rnd(-0.6, 0.6) * s, vy: rnd(0.4, 1.2), vx: rnd(-1, 1), vz: rnd(-1, 1), life: rnd(1.2, 2), s0: s, s1: s * 2.8, c: col, a0: 0.7, a1: 0, drag: 1.5, fade: 0.1 }) }
// one damage entry point for every destructible; big = from a blast
export function hurtProp(p, dmg, big, hooks) {
  if (p.car) return damageCar(p, dmg, hooks);
  if (p.state >= 2 || (p.blastOnly && !big)) return;
  p.hp -= dmg; const st = p.hp <= 0 ? 2 : p.hp <= p.max * 0.5 ? 1 : 0; if (st <= p.state) return;
  p.state = st; p.onState(st);
}
function sandbag(K, x, z, r, sc, y0) { const p = { x, z, hp: 140, max: 140, state: 0, i: W.sand.count++, r, sc, y0 };
  p.box = addBox(x, z, 1.3, 0.55, r, 1.05, p);
  p.onState = st => { const q = new THREE.Quaternion().setFromAxisAngle(_v.set(0, 1, 0), p.r);
    if (st === 1) { W.sand.kit.set(p.i, _m4.compose(_v.set(p.x, p.y0 * 0.6, p.z), q, new THREE.Vector3(p.sc * 1.06, p.sc * 0.6, p.sc))); W.sand.kit.color(p.i, DAMAGED); p.box.h = 0.62; burst(p.x, p.z, 4, CONC, 0.25, 0.7); dustCloud(p.x, p.z, 3, 0.8, [0.6, 0.58, 0.55]) }
    else { W.sand.kit.set(p.i, _m4.compose(_v.set(p.x, p.y0 * 0.22, p.z), q, new THREE.Vector3(p.sc * 1.15, p.sc * 0.22, p.sc * 1.1))); W.sand.kit.color(p.i, RUBBLE); p.box.on = false; W.dirty = true; burst(p.x, p.z, 7, CONC, 0.3, 1); dustCloud(p.x, p.z, 5, 1, [0.6, 0.58, 0.55]); snd('crumble', { vol: 0.5, x: p.x, z: p.z }) } };
  W.props.push(p); return p }
function barrier(b) { b.hp = 220; b.max = 220; b.state = 0;
  b.onState = st => { const q = new THREE.Quaternion().setFromAxisAngle(_v.set(0, 1, 0), b.r);
    if (st === 1) { _m4.compose(_v.set(b.x, -0.12, b.z), q.multiply(new THREE.Quaternion().setFromAxisAngle(_v.set(1, 0, 0), rnd(-0.12, 0.12))), new THREE.Vector3(1, 0.85, 1)); W.barIM.setMatrixAt(b.i, _m4); W.barIM.setColorAt(b.i, DAMAGED); b.box.h = 0.75; burst(b.x, b.z, 4, CONC, 0.28, 0.6); dustCloud(b.x, b.z, 3, 0.8) }
    else { _m4.compose(_v.set(b.x, -0.55, b.z), q, new THREE.Vector3(1.05, 0.32, 1.1)); W.barIM.setMatrixAt(b.i, _m4); W.barIM.setColorAt(b.i, RUBBLE); b.box.on = false; W.dirty = true; burst(b.x, b.z, TOUCH ? 5 : 8, CONC, 0.3, 1); dustCloud(b.x, b.z, 5, 1); FX.scorch.add(b.x, b.z, 2.2); snd('crumble', { vol: 0.7, x: b.x, z: b.z }) }
    W.barIM.instanceMatrix.needsUpdate = true; W.barIM.instanceColor.needsUpdate = true };
  W.props.push(b) }
// street lamps topple in a blast (the light pool and head glow go out); one hit is enough
function lamp(i, x, z, ry, hx, hz, top) { const p = { x, z, hp: 1, max: 1, state: 0, i, ry, blastOnly: true, fall: 0, dir: 0 };
  p.onState = () => { p.state = 2; p.fall = 0.001; p.dir = Math.atan2(p.x - (p.bx ?? p.x - 1), p.z - (p.bz ?? p.z)); p.box.on = false; W.dirty = true;
    _m4.makeScale(0, 0, 0); W.poolIM.setMatrixAt(i, _m4); W.poolIM.instanceMatrix.needsUpdate = true; const hp = W.heads.geometry.attributes.position; hp.setY(i, -50); hp.needsUpdate = true;
    sparksAt(hx, top, hz); snd('crumble', { vol: 0.5, x, z }) };
  p.box = addBox(x, z, 0.18, 0.18, 0, 4, p); W.props.push(p); W.lampP.push(p); return p }
function sparksAt(x, y, z) { for (let i = 0; i < 14; i++) { const a = rnd(0, 6.28); FX.lines.add({ p: [x, y, z], v: [Math.cos(a) * rnd(1, 5), rnd(0, 4), Math.sin(a) * rnd(1, 5)], len: 0.2, grav: 14, life: rnd(0.4, 0.9), w: 0.05, c: [1, 0.8, 0.45] }) } }
// hydrants burst and spray water for a while
function hydrant(i, x, z) { const p = { x, z, hp: 1, max: 1, state: 0, i, blastOnly: false, spray: 0 };
  p.onState = () => { p.state = 2; p.spray = 9; _m4.makeScale(0, 0, 0); W.hyd.set(i, _m4); p.box.on = false; W.dirty = true; burst(x, z, 4, new THREE.Color(0x8a1c14), 0.16, 0.8, 0.4); snd('crumble', { vol: 0.4, x, z }) };
  p.box = addBox(x, z, 0.25, 0.25, 0, 0.8, p); W.props.push(p); W.hydP.push(p); return p }
// ground-floor storefronts blow open in big blasts to show the room behind (upper floors stay)
function storefront(gp, x, z, ry, nx, nz) { const p = { x, z, hp: 380, max: 380, state: 0, gp, blastOnly: true, nx, nz, ry };
  p.onState = st => { if (st === 1) { burst(x - nx * 0.8, z - nz * 0.8, 5, GLASS, 0.12, 0.8, 1.6); dustCloud(x - nx, z - nz, 3, 1) ; return }
    p.gp.visible = false; const i = W.rooms.n++; _m4.compose(_v.set(x + nx * 2.4, 1.6, z + nz * 2.4), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(3, 3.2, 4.6)); W.rooms.im.setMatrixAt(i, _m4); W.rooms.im.count = W.rooms.n; W.rooms.im.instanceMatrix.needsUpdate = true;
    burst(x - nx * 1.2, z - nz * 1.2, TOUCH ? 10 : 16, new THREE.Color(0x6e5a4a), 0.35, 1.3, 1.5); burst(x - nx, z - nz, 6, GLASS, 0.1, 1.2, 1.8); dustCloud(x - nx * 1.5, z - nz * 1.5, 7, 1.6, [0.5, 0.47, 0.44]); FX.scorch.add(x - nx * 1.2, z - nz * 1.2, 3.5); snd('crumble', { vol: 0.9, x, z }) };
  W.props.push(p); return p }
export function stepProps(dt) {
  for (const p of W.lampP) if (p.fall > 0 && p.fall < 1) { p.fall = Math.min(1, p.fall + dt * (0.6 + p.fall * 3)); const a = p.fall * p.fall * 1.45;
    const q = new THREE.Quaternion().setFromAxisAngle(_v.set(Math.cos(p.dir), 0, -Math.sin(p.dir)), a).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.ry));
    W.lampK.set(p.i, _m4.compose(new THREE.Vector3(p.x, 0.18, p.z), q, new THREE.Vector3(1, 1, 1))); if (p.fall >= 1) { dustCloud(p.x + Math.sin(p.dir) * 3, p.z + Math.cos(p.dir) * 3, 4, 1); FX.chunks && burst(p.x + Math.sin(p.dir) * 4, p.z + Math.cos(p.dir) * 4, 3, METAL, 0.14, 0.5); snd('crumble', { vol: 0.35, x: p.x, z: p.z }) } }
  for (const p of W.hydP) if (p.spray > 0) { p.spray -= dt; for (let k = 0; k < (TOUCH ? 1 : 2); k++) FX.puff.add({ x: p.x, y: 0.5, z: p.z, vx: rnd(-1, 1), vy: rnd(6, 8) * Math.min(1, p.spray / 3 + 0.3), vz: rnd(-1, 1), life: rnd(0.8, 1.2), s0: 0.25, s1: 0.9, c: [0.75, 0.85, 0.95], a0: 0.75, a1: 0, grav: 9 }); if (Math.random() < dt * 3) FX.blood.add(p.x + rnd(-1.5, 1.5), p.z + rnd(-1.5, 1.5), rnd(1, 2), rnd(0, 6), 1, new THREE.Color(0x0a1420)) }
}
// a blast: damage every destructible in range, scaled by distance
export function blastProps(x, z, r, dmg, hooks, skip) {
  for (const p of W.props) { if (p === skip || p.state >= 2 && !p.car) continue; const d = Math.hypot(p.x - x, p.z - z); const reach = r + (p.car ? 1.8 : p.gp ? 2.5 : 1);
    if (d < reach) { if (p.i !== undefined && W.lampP.includes(p)) { p.bx = x; p.bz = z } hurtProp(p, dmg * (1 - 0.6 * d / reach), true, hooks) } }
}
// ---------- build ----------
export async function buildLevel() {
  // every level prop comes from assets/lo: decimated for the top-down camera (0.13.1), one set for all devices
  const O = n => 'assets/lo/' + n + '.glb', X = O;
  const K = {};
  const KN = { apt: 'env_modular_urban_apartments_facade', fac: 'env_modular_factory_facade', bar: 'env_concrete_road_barrier_02', trash: 'env_metal_trash_can', stove: 'env_barrel_stove', ubox: 'env_utility_box_01' };
  await Promise.all([...Object.entries(KN).map(([k, n]) => load(O(n)).then(g => K[k] = g)),
    ...[['tank1', 'tank1'], ['tank2', 'tank2'], ['wreck', 'wreck'], ['crate', 'crate_tarp_large']].map(([k, n]) => opt(X(n)).then(g => K[k] = g)),
    opt('assets/kit/barrier.glb').then(g => K.sand = g), opt('assets/kit/hydrant.glb').then(g => K.hyd = g),
    // the shared Meshy street kit (real-world size, base on the ground): lights, furniture, parked cars (0.14.0)
    ...['streetlight', 'bench', 'busshelter', 'trashbin', 'cone', 'barrel'].map(n => load('assets/kit/' + n + '.glb').then(g => K[n] = g)),
    ...['sedan', 'hatch', 'suv', 'wagon', 'pickup'].flatMap(n => [load('assets/kit/car_' + n + '.glb').then(g => K['car_' + n] = g), load('assets/kit/car_' + n + '_far.glb').then(g => K['far_' + n] = g)])]);
  K.lamp = K.streetlight;

  // ground: dirt and gravel blended in world space, roads, lane paint, sidewalks and curbs
  const gm = PBR('Ground037', [1, 1], { rough: 0.95, col: 0x6f6a62 }); const tB = tex('Gravel043_c', [1, 1], true);
  gm.onBeforeCompile = sh => { sh.uniforms.tB = { value: tB }; sh.uniforms.tNoise = { value: NOISE };
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vWP;\nvoid main() {').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying vec3 vWP;uniform sampler2D tB;' + GN + '\nvoid main() {').replace('#include <map_fragment>', `vec2 wuv=vWP.xz;vec4 ca=texture2D(map,wuv*0.2);vec4 cb=texture2D(tB,wuv*0.33);diffuseColor*=mix(ca,cb,smoothstep(0.45,0.65,gf(wuv*0.07))*0.85);`) };
  gm.customProgramCacheKey = () => 'ground'; if (gm.normalMap) gm.normalMap.repeat.set(40, 40);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), gm); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.userData.dyn = true; ground.renderOrder = 2; S.add(ground); // drawn after the roads and walks on top of it, so the depth test skips the hidden ground (overdraw)
  const roadM = PBR('Asphalt031', [1, 1], { rough: 0.62, col: 0x7c8088 }); grime(roadM, { cracks: tex('AsphaltDamage001_c', [1, 1], true), wet: true, key: 'road', ws: true, dirt: 0.16 });
  // one plane per street piece (the crossing used to be covered twice: dark seams where the two planes fought)
  for (const [w, d, x, z] of [[120, 2 * RW, 0, 0], [2 * RW, 60 - RW, 0, (60 + RW) / 2], [2 * RW, 60 - RW, 0, -(60 + RW) / 2]]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), roadM); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.012, z); r.receiveShadow = true; STATIC.add(r) }
  roadM.polygonOffset = true; roadM.polygonOffsetFactor = -1;
  const lineM = new THREE.MeshStandardMaterial({ color: 0x67635a, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let i = -56; i < 56; i += 6) for (const [x, z, r] of [[i, 0, 0], [0, i, Math.PI / 2]]) { if (Math.abs(i) < SW + 1) continue; const l = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.16), lineM); l.rotation.set(-Math.PI / 2, 0, r); l.position.set(x, 0.02, z); STATIC.add(l) }
  for (const [x, z, r] of [[0, SW, 0], [0, -SW, 0], [SW, 0, Math.PI / 2], [-SW, 0, Math.PI / 2]]) for (let k = -4; k <= 4; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.6), lineM); l.rotation.set(-Math.PI / 2, 0, r); l.position.set(x + (r ? 0 : k * 1.25), 0.02, z + (r ? k * 1.25 : 0)); STATIC.add(l) }
  const walk = PBR('PavingStones142', [1, 1], { rough: 0.85, col: 0x8e8a84 }), curbM = PBR('Concrete046', [1, 1], { col: 0x9a958d }); grime(walk, { key: 'walk', dirt: 0.5 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const L = E - RW;
    for (const along of ['x', 'z']) { const g = new THREE.BoxGeometry(along === 'x' ? L : SW - RW, 0.14, along === 'x' ? SW - RW : L); const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (along === 'x' ? L : 3) / 2, uv.getY(i) * (along === 'x' ? 3 : L) / 2);
      const m = new THREE.Mesh(g, walk); if (along === 'x') m.position.set(sx * (RW + L / 2), 0.07, sz * (RW + (SW - RW) / 2)); else m.position.set(sx * (RW + (SW - RW) / 2), 0.07, sz * (RW + L / 2)); STATIC.add(m);
      const c = new THREE.Mesh(new THREE.BoxGeometry(along === 'x' ? L : 0.28, 0.2, along === 'x' ? 0.28 : L), curbM); if (along === 'x') c.position.set(sx * (RW + L / 2), 0.1, sz * (RW + 0.14)); else c.position.set(sx * (RW + 0.14), 0.1, sz * (RW + L / 2)); STATIC.add(c) } }

  // lots: the SW parking lot is asphalt, the NE checkpoint a concrete slab (the corners used to be the same brown dirt)
  { const lotA = PBR('Asphalt031', [1, 1], { rough: 0.7, col: 0x6c6e74 }); grime(lotA, { wet: true, key: 'lotA', ws: true, dirt: 0.25 }); lotA.polygonOffset = true; lotA.polygonOffsetFactor = -1;
    const lotC = PBR('Concrete046', [1, 1], { rough: 0.9, col: 0x8a857c }); grime(lotC, { key: 'lotC', ws: true, dirt: 0.35 }); lotC.polygonOffset = true; lotC.polygonOffsetFactor = -1;
    for (const [m, x, z] of [[lotA, -(SW + E) / 2, (SW + E) / 2], [lotC, (SW + E) / 2, -(SW + E) / 2]]) { const L = new THREE.Mesh(new THREE.PlaneGeometry(E - SW, E - SW), m); L.rotation.x = -Math.PI / 2; L.position.set(x, 0.02, z); L.receiveShadow = true; STATIC.add(L) } }
  // city frame: modular facades just outside the north, west and east edges (lit windows here and there)
  W.fronts = [];
  if (K.apt && K.fac) { const lit = [new THREE.MeshBasicMaterial({ color: 0xd99a58 }), new THREE.MeshBasicMaterial({ color: 0x7fa8d8 })]; const fillM = new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: 1 }), roofM = PBR('Concrete046', [8, 8], { col: 0x8a857e, rough: 0.95 });
    const APT = { shops: ['door_window_small_01', 'door_centered_large_01', 'door_window_small_05', 'door_offset_small_03'], win: ['window_centered_double_01', 'window_centered_small_01', 'window_centered_double_02'] };
    const FAC = { shops: ['door_recessed_large_01', 'door_window_small_01'], win: ['window_tall_large_02', 'window_centered_medium_01'] };
    const face = (kit, K2, gp, x0, z0, ux, uz, ry, nx, nz, bays, floors, k0) => { for (let b = 0; b < bays; b++) { const x = x0 + ux * 3 * (b + 1), z = z0 + uz * 3 * (b + 1), shop = K2.shops[(b + k0) % K2.shops.length];
      // every third ground-floor bay is a storefront that can be blown open (its own small merged group)
      const breakable = (b + k0) % 3 === 1, g0 = breakable ? new THREE.Group() : gp; if (breakable) { S.add(g0); W.fronts.push(g0) }
      piece(kit, 'wall_' + shop, x, 0, z, ry, g0); piece(kit, shop, x, 0, z, ry, g0); piece(kit, 'dado_' + shop, x, 0, z, ry, g0) || piece(kit, 'dado_standard_standard_01', x, 0, z, ry, g0);
      if (breakable) storefront(g0, x - ux * 1.5 - nx * 0.4, z - uz * 1.5 - nz * 0.4, ry, nx, nz);
      for (let f = 1; f <= floors; f++) { const w = K2.win[(b + f + k0) % K2.win.length]; const hw = piece(kit, 'wall_' + w, x, f * 3, z, ry, gp), hp = piece(kit, w, x, f * 3, z, ry, gp);
        if (hw && hp && (b * 7 + f * 3 + k0) % 5 === 0) { const q = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.2), lit[(b + f) % 2]); q.position.set(x - ux * 1.5 - nx * 0.6, f * 3 + 1.4, z - uz * 1.5 - nz * 0.6); q.rotation.y = ry; gp.add(q) } }
      piece(kit, 'cornice_standard_standard_01', x, floors * 3 + 3, z, ry, gp) } };
    const FL = TOUCH ? 1 : 2, D = 10; let k0 = 0;
    for (const [nx, nz] of [[0, 1], [1, 0], [-1, 0]]) for (const side of [-1, 1]) { const apt = (k0++ % 2) === 0, kit = apt ? K.apt : K.fac, K2 = apt ? APT : FAC, floors = apt ? FL + 1 : FL, top = floors * 3 + 3;
      const ry = Math.atan2(nx, nz), ux = Math.cos(ry), uz = -Math.sin(ry), span = E - SW - 1, bays = Math.floor(span / 3);
      const fx = -nx * (E + 0.6), fz = -nz * (E + 0.6), along = side * (SW + 1 + span / 2), cx = fx + (nz ? along : 0) - nx * D / 2, cz = fz + (nx ? along : 0) - nz * D / 2;
      const x0 = fx + (nz ? along : 0) - ux * (bays * 3 / 2 + 1.5), z0 = fz + (nx ? along : 0) - uz * (bays * 3 / 2 + 1.5); face(kit, K2, STATIC, x0, z0, ux, uz, ry, nx, nz, bays, floors, k0 * 3);
      const fill = new THREE.Mesh(new THREE.BoxGeometry(nz ? bays * 3 : D, top - 0.2, nz ? D : bays * 3), fillM); fill.position.set(cx - nx * 0.4, (top - 0.2) / 2, cz - nz * 0.4); STATIC.add(fill);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(nz ? bays * 3 + 0.4 : D + 0.4, 0.3, nz ? D + 0.4 : bays * 3 + 0.4), roofM); roof.position.set(cx - nx * 0.4, top + 0.05, cz - nz * 0.4); STATIC.add(roof) } }

  // ruined brick runs: low cover
  const brick = PBR('Bricks105', [1, 1], { rough: 0.9, col: 0xb5aaa0 });
  const ruin = (x0, z0, x1, z1, hMin = 0.8, hMax = 1.6, gap = 0.25) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.6)), dx = (x1 - x0) / n, dz = (z1 - z0) / n, ry = Math.atan2(-(z1 - z0), x1 - x0);
    for (let i = 0; i < n; i++) { if (Math.random() < gap) continue; const h = rnd(hMin, hMax), g = new THREE.BoxGeometry(1.6, h, 0.4); const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 0.8, uv.getY(j) * h * 0.5);
      const m = new THREE.Mesh(g, brick), x = x0 + dx * (i + 0.5), z = z0 + dz * (i + 0.5), r = ry + rnd(-0.06, 0.06); m.position.set(x, h / 2, z); m.rotation.y = r; prep(m, true); STATIC.add(m); addBox(x, z, 0.82, 0.24, r, h) } };
  ruin(-E, E - 1, -SW - 1, E - 1, 0.6, 1.3, 0.3); ruin(SW + 1, E - 1, E, E - 1, 0.6, 1.3, 0.3);

  // lamps along both streets: model, a warm head glow and a pool of light on the ground
  const pools = []; W.lampHeads = []; const LP = [];
  // Meshy street light (6.6 m, twin arms reaching over the road), by the kerb
  for (const x of [-32, -20, 20, 32]) for (const z of [-RW - 0.7, RW + 0.7]) LP.push([x, z, Math.PI / 2]);
  for (const z of [-32, -20, 20, 32]) for (const x of [-RW - 0.7, RW + 0.7]) LP.push([x, z, 0]);
  W.lampK = kit(K.lamp, LP.length, true); const lb = W.lampK.box;
  LP.forEach(([x, z, ry], i) => { const q = new THREE.Quaternion().setFromAxisAngle(_v.set(0, 1, 0), ry); W.lampK.set(i, _m4.compose(new THREE.Vector3(x, 0.0, z), q, new THREE.Vector3(1, 1, 1)));
    const hx = x, hz = z, top = lb.max.y;
    pools.push([hx, hz]); W.lampHeads.push(hx, top - 0.5, hz); lamp(i, x, z, ry, hx, hz, top) });
  // hydrants on the corners
  if (K.hyd) { const HP = [[7.6, -12], [-7.6, 12], [12, 7.6], [-12, -7.6], [7.6, 26], [-26, -7.6]]; W.hyd = kit(K.hyd, HP.length); const hb = W.hyd.box, hs = 1;
    HP.forEach(([x, z], i) => { W.hyd.set(i, _m4.compose(new THREE.Vector3(x, -hb.min.y * hs + 0.14, z), new THREE.Quaternion(), new THREE.Vector3(hs, hs, hs))); hydrant(i, x, z) }) }
  // the rooms behind storefronts (shown when one is blown open): one instanced draw
  { const rm = PBR('PaintedPlaster013', [2, 1], { col: 0x5a4a3c, rough: 0.95 }); rm.side = THREE.BackSide; W.rooms = { im: new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), rm, 12), n: 0 }; W.rooms.im.count = 0; S.add(W.rooms.im) }
  // cars: the ones in the streets can be blown up, the parking lot rows are scenery
  const CARS = ['sedan', 'hatch', 'suv', 'wagon', 'pickup'], PAINT = [0x6e1a17, 0x1d2a3e, 0x8c8f93, 0x1a1b1d, 0xb8b4aa, 0x2f3b2c, 0x7a5a24, 0x40464e];
  const carKits = CARS.map(n => K['car_' + n]), farKits = CARS.map(n => K['far_' + n]); let paintN = 0;
  // white Meshy bodies take a paint colour: bright, low-saturation texels are tinted (glass, lights, tyres keep theirs)
  const paint = (o, hex) => { const pc = new THREE.Color(hex); o.traverse(m => { if (!m.isMesh) return; m.material = m.material.clone(); m.material.normalMap = null;
    m.material.onBeforeCompile = sh => { sh.uniforms.paintC = { value: pc }; sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 paintC;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n{vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float k=smoothstep(0.32,0.6,mx)*(1.0-smoothstep(0.06,0.16,mx-mn));diffuseColor.rgb=mix(c,paintC*(0.55+mx*0.6)*diffuse,k);}') };
    m.material.customProgramCacheKey = () => 'paint' }) };
  const carAt = (g, x, z, ry, live, burnt = false) => { const o = prep(g.scene.clone(true), true); paint(o, PAINT[paintN++ % PAINT.length]); let b = new THREE.Box3().setFromObject(o);
    if (b.max.z - b.min.z > b.max.x - b.min.x) { o.rotation.y = Math.PI / 2; o.updateMatrixWorld(true); b = new THREE.Box3().setFromObject(o) }
    o.scale.setScalar(4.6 / (b.max.x - b.min.x)); o.updateMatrixWorld(true); b = new THREE.Box3().setFromObject(o); o.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
    const w = new THREE.Group(); w.add(o); w.position.set(x, 0, z); w.rotation.y = ry; (live ? S : STATIC).add(w); if (burnt) { burn(o, 0.2); W.fires.push({ x, z, y: 1.4, t: rnd(0, 9), acc: 0, s: 1.1 }) }
    const c = { o: w, x, z, hp: 260, max: 260, dead: burnt, car: true };
    c.box = addBox(x, z, 2.25, 1.0, ry, 1.45, live ? c : null); if (live) { bake(w, 99); W.cars.push(c); W.props.push(c) } return c };
  [[-3.5, -14, 1.5], [3, 15, 1.6], [-15, 2.5, 0.1], [17, -3, 0.05], [-26, 4, 0.12], [28, -4.2, 3.1], [4, -27, 1.62], [-3.6, 25, 1.5]].forEach(([x, z, ry], i) => carAt(carKits[i % carKits.length], x, z, ry, true));
  const bayM = new THREE.MeshStandardMaterial({ color: 0x8f897a, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const zr of [17, 30]) for (let i = 0; i < 6; i++) { const x = -14 - i * 4.2; const l = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 5), bayM); l.rotation.x = -Math.PI / 2; l.position.set(x + 2.1, 0.02, zr); STATIC.add(l);
    if ((i * 7 + zr) % 3 !== 0) carAt(farKits[(i + zr) % farKits.length], x, zr, Math.PI / 2 + rnd(-0.12, 0.12), false, (i + zr) % 4 === 0) }

  // concrete barrier lines (instanced, breakable in blasts)
  { let mesh = null; K.bar.scene.updateMatrixWorld(true); K.bar.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o });
    const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld); geo.computeBoundingBox(); const bb = geo.boundingBox;
    const lines = [[0, -22, 0, 2], [0, 22, 0, 2], [-22, 0, Math.PI / 2, 2], [22, 0, Math.PI / 2, 2], [16, -16, 0, 3], [24, -31, 0, 3], [31, -20, Math.PI / 2, 2], [-8, -33, 0, 2], [-30, 11, 0, 2]];
    for (const [x, z, r, n] of lines) for (let k = 0; k < n; k++) { const ox = Math.cos(r) * k * 2.05 - (n - 1) * Math.cos(r), oz = -Math.sin(r) * k * 2.05 + (n - 1) * Math.sin(r); W.bars.push({ x: x + ox, z: z + oz, r: r + rnd(-.08, .08) }) }
    const im = new THREE.InstancedMesh(geo, mesh.material, W.bars.length); im.castShadow = true; im.receiveShadow = true; const Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    W.bars.forEach((b, i) => { b.i = i; _m4.compose(_v.set(b.x, 0, b.z), new THREE.Quaternion().setFromAxisAngle(Y, b.r), one); im.setMatrixAt(i, _m4);
      b.box = addBox(b.x + (bb.min.x + bb.max.x) / 2 * Math.cos(b.r), b.z - (bb.min.x + bb.max.x) / 2 * Math.sin(b.r), (bb.max.x - bb.min.x) / 2 + 0.05, (bb.max.z - bb.min.z) / 2 + 0.05, b.r, bb.max.y, b); im.setColorAt(i, WHITE); barrier(b) });
    S.add(im); W.barIM = im }

  // NW: the alien crash site (ruined foundations, scorch, fires)
  const landmark = (g, x, z, ry, len, { burnt = true, tilt = 0 } = {}) => { const o = prep(g.scene.clone(true)); if (burnt) burn(o, 0.38);
    o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3()), sc = len / Math.max(sz.x, sz.z); o.scale.multiplyScalar(sc);
    o.position.set(-(b.min.x + b.max.x) / 2 * sc, -b.min.y * sc - 0.15, -(b.min.z + b.max.z) / 2 * sc); const w = new THREE.Group(); w.add(o); w.position.set(x, 0, z); w.rotation.set(tilt, ry, 0); STATIC.add(w);
    const lx = sz.x * sc, lz = sz.z * sc; addBox(x, z, lx / 2 * 0.8, lz / 2 * 0.75, ry, 2.5);
    W.fires.push({ x: x + rnd(-1, 1), z: z + rnd(-1, 1), y: Math.min(3, sz.y * sc * 0.5), t: rnd(0, 9), acc: 0, s: 1.3 }); FX.scorch.add(x, z, len * 0.9); return w };
  if (K.wreck) landmark(K.wreck, -25, -25, 0.7, 15, { burnt: false, tilt: 0.1 });
  ruin(-38, -13, -28, -13); ruin(-38, -13, -38, -22); ruin(-14, -38, -14, -30); ruin(-22, -38, -14, -38, 0.6, 1.2);
  const stove = (x, z) => { place(K.stove, x, 0, z); W.fires.push({ x, z, y: 1.1, t: rnd(0, 9), acc: 0, s: 0.75 }); addBox(x, z, 0.45, 0.45, 0, 1) };
  for (const [x, z] of [[-13, -21], [-31, -12], [-18, -31]]) { stove(x, z); const t = place(K.trash, x + 1.2, 0, z + 0.8, rnd(0, 6)); boxOf(t) }
  // NE: army checkpoint with a burnt-out tank and supply crates
  if (K.tank1) landmark(K.tank1, 30, -30, 0.6, 8.5);
  if (K.crate) for (const [x, z, r] of [[14, -27, 0.2], [15.6, -27.3, 0.1], [14.8, -25.4, 1.4], [36, -12, 0.3]]) { const o = place(K.crate, x, 0, z, r, 1); fitTo(o, 1.4, 'y'); o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setRGB(0.42, 0.45, 0.32) } }); boxOf(o) }
  for (const [x, z] of [[33, -14], [12, -34]]) boxOf(place(K.ubox, x, 0.18, z, rnd(0, 6)));
  // SW: parking lot (rows above), a wrecked tank, a burning barrel
  if (K.tank2) landmark(K.tank2, -34, 23.5, 1.4, 7);
  for (const [x, z] of [[-12, 23], [-38, 13]]) boxOf(place(K.trash, x, 0, z, rnd(0, 6)));
  stove(-22, 24);
  // SE: plaza with planters and a second wreck
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), PBR('PavingStones142', [22, 22], { rough: 0.85, col: 0xb0aaa0 })); grime(plaza.material, { wet: true, key: 'plaza', dirt: 0.5 });
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(25, 0.03, 25); plaza.material.polygonOffset = true; plaza.material.polygonOffsetFactor = -1; STATIC.add(plaza);
  // raised concrete planters (0.45 m kerbs, soil and overgrown grass) with benches facing out: a real plaza at human scale
  const grass = PBR('Grass004', [1.5, 1.5], { rough: 1, col: 0x6f7a5c }), planterM = PBR('Concrete046', [1, 1], { col: 0xa39d94, rough: 0.9 });
  for (const [x, z, w, d] of [[17, 17, 5, 5], [33, 17, 5, 5], [17, 33, 5, 5], [33, 33, 5, 5]]) {
    const gm2 = new THREE.Mesh(new THREE.PlaneGeometry(w, d), grass); gm2.rotation.x = -Math.PI / 2; gm2.position.set(x, 0.4, z); STATIC.add(gm2);
    for (const [ox, oz, lx, lz] of [[0, -d / 2, w + 0.3, 0.3], [0, d / 2, w + 0.3, 0.3], [-w / 2, 0, 0.3, d], [w / 2, 0, 0.3, d]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(lx, 0.45, lz), planterM); k.position.set(x + ox, 0.225, z + oz); prep(k, true); STATIC.add(k) }
    addBox(x, z, w / 2 + 0.15, d / 2 + 0.15, 0, 0.45);
    if (K.bench) for (const [bx, bz, br] of [[x - w / 2 - 0.9, z, Math.PI], [x + w / 2 + 0.9, z, 0]]) boxOf(place(K.bench, bx, 0, bz, br)) }
  // street furniture from the kit: a bus stop on Hollis, bins by the lamps, cones and barrels at the checkpoint
  if (K.busshelter) { for (const [x, z, r] of [[-26, RW + 1.6, Math.PI / 2], [26, -RW - 1.6, -Math.PI / 2]]) boxOf(place(K.busshelter, x, 0, z, r)) }
  if (K.trashbin) for (const [x, z] of [[-18.5, RW + 1.2], [21.5, -RW - 1.2], [RW + 1.2, -18.5], [-RW - 1.2, 21.5], [RW + 1.2, 33.5]]) boxOf(place(K.trashbin, x, 0, z, rnd(0, 6)));
  if (K.cone) for (const [x, z] of [[11, -21.2], [12.5, -21.4], [14, -21.1], [-11.5, 21.3], [-13, 21.1], [3.6, -20], [-3.4, 20.2]]) place(K.cone, x, 0, z, rnd(0, 6));
  if (K.barrel) for (const [x, z] of [[18.5, -24.5], [19.3, -25.4], [21, -19.5], [-21.5, 19], [-20.6, 19.9]]) boxOf(place(K.barrel, x, 0, z, rnd(0, 6)));
  if (K.tank2) landmark(K.tank2, 25, 25, 2.5, 7);
  stove(30, 19);
  // cover posts: Poly Haven Jersey barriers (the Meshy sandbag pile read as a wrecked car from above)
  if (K.sand) { const SP = [[-3.2, -4.2, 0], [3.2, 4.2, Math.PI], [20, -22, 0.3], [27, -20, -0.2], [24, -26, 1.5], [-20, -18, 2.4], [-30, -30, 0.6], [20, 30, 0], [-16, 36, 0], [-36, 32, 1.6], [-6, -18, 0.1], [6, 18, 3.1]];
    W.sand = { kit: kit(K.sand, SP.length, true), count: 0 }; const b = W.sand.kit.box, sc = 3.0 / Math.max(b.max.x - b.min.x, b.max.z - b.min.z);
    for (const [x, z, r] of SP) { const y0 = -b.min.y * sc; const p = sandbag(K, x, z, r, sc, y0); W.sand.kit.set(p.i, _m4.compose(new THREE.Vector3(x, y0, z), new THREE.Quaternion().setFromAxisAngle(_v.set(0, 1, 0), r), new THREE.Vector3(sc, sc, sc))); W.sand.kit.color(p.i, WHITE) } }
  // manholes, oil stains, rubble
  { const mh = new THREE.MeshStandardMaterial({ map: tex('ManholeCover001_c', [1, 1], true), roughness: 0.5, metalness: 0.4, polygonOffset: true, polygonOffsetFactor: -3 });
    for (const [x, z] of [[2.5, -14], [-2.5, 13], [-13, -2.5], [14, 2.5], [2.5, -31], [-2.5, 30], [30, 2.5], [-31, -2.5]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20).rotateX(-Math.PI / 2), mh); m.position.set(x, 0.022, z); STATIC.add(m) } }
  { const n = TOUCH ? 120 : 260, g = new THREE.DodecahedronGeometry(0.5, 0), m = PBR('Concrete046', [0.4, 0.4], { col: 0x8f8a82, rough: 0.95 }), im = new THREE.InstancedMesh(g, m, n); im.castShadow = false; im.receiveShadow = true;
    const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(); let k = 0;
    while (k < n) { let x, z; const r = Math.random(); if (r < 0.5) { const al = rnd(-E, E), side = (Math.random() < 0.5 ? -1 : 1) * rnd(SW - 0.4, SW + 1.6); if (Math.abs(al) < SW + 0.5) continue; if (Math.random() < 0.5) { x = al; z = side } else { x = side; z = al } } else if (r < 0.8) { x = rnd(-38, -12); z = rnd(-38, -12) } else { x = rnd(-E, E); z = rnd(E - 3, E) }
      const s0 = rnd(0.08, 0.36); e.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); q.setFromEuler(e); v.set(x, s0 * 0.3, z); sc.set(s0 * rnd(0.8, 1.6), s0 * rnd(0.5, 1), s0 * rnd(0.8, 1.4)); _m4.compose(v, q, sc); im.setMatrixAt(k++, _m4) }
    S.add(im) }
  for (const [x, z] of [[-2, -30], [2, 33], [-31, 1], [29, -1], [7, -9]]) FX.scorch.add(x, z, rnd(2.6, 4));
  // outer walls
  addBox(0, -E - 5, 60, 5, 0, 9); addBox(0, E + 5, 60, 5, 0, 9); addBox(-E - 5, 0, 5, 60, 0, 9); addBox(E + 5, 0, 5, 60, 0, 9);

  // lamp light: additive pools on the ground and glowing heads, one draw each
  { const pm = new THREE.InstancedMesh(new THREE.CircleGeometry(4.6, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffa050, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }), pools.length);
    pools.forEach(([x, z], i) => { _m4.makeTranslation(x, 0.21, z); pm.setMatrixAt(i, _m4) }); pm.renderOrder = 1; S.add(pm); W.poolIM = pm;
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(W.lampHeads, 3));
    const pts = new THREE.Points(hg, new THREE.PointsMaterial({ map: glowTex, color: 0xffb16a, size: 1.6, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); S.add(pts); W.heads = pts }

  // spawn points: the four street mouths and gaps along the edges
  W.spawns = [[0, -39], [0, 39], [-39, 0], [39, 0], [-3, -39], [3, 39], [-39, 3], [39, -3], [-25, -38.5], [25, -38.5], [-38.5, -25], [38.5, 25], [-38.5, 30], [38.5, -32], [-20, 38.5], [24, 38.5]];
  bake(STATIC); for (const g of W.fronts) bake(g, 99);
  return K;
}
