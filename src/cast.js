// Character templates: load once, normalise height, alias clip names, give the cast one look (levelled colour, rim light).
import { THREE, load, opt, TOUCH, clamp } from './core.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';

export const TPL = {};
// clip aliases per model family -> idle, walk, run, attack, hit, die, shoot, roar, throw
const ALIAS = {
  'Zombie Scream': 'attack', 'Hit Reaction': 'hit', 'Gunshot Reaction': 'hit', 'Shot and Fall Forward': 'die', 'Shot and Fall Backward': 'die',
  'Walk Forward While Shooting': 'shoot', Idle: 'idle', Walk: 'walk', Run: 'run', Attack: 'attack', Hit: 'hit', Death: 'die', Scream: 'roar',
  Throw: 'throw', Roar: 'roar', HitBig: 'hit', DieB: 'die', Prowl: 'run'
};
const LUMC = {};
function texLum(t) { const im = t && t.image; if (!im || !im.width) return 0.35; if (LUMC[t.uuid]) return LUMC[t.uuid];
  try { const cv = document.createElement('canvas'); cv.width = cv.height = 24; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let s = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 10) continue; const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255; if (l < 0.02) continue; s += l; n++ } return LUMC[t.uuid] = n ? s / n : 0.35 } catch (e) { return 0.35 } }
const GRADE = new THREE.Color(0.93, 0.95, 1.0);
// one look for the whole cast: levelled albedo, a little desaturation toward the night grade, a coloured rim so they read on dark ground
function look(root, rim, boost) {
  const rc = new THREE.Color(...rim), seen = new Set();
  root.traverse(o => { if (!o.isMesh || !o.material || seen.has(o.material)) return; const m = o.material; seen.add(m);
    if (m.emissive) { m.emissive.setRGB(0, 0, 0); m.emissiveMap = null }
    if (m.map && m.color) m.color.setScalar(clamp(0.42 / Math.max(0.05, texLum(m.map)), 0.6, 2.4) * boost);
    if (m.roughness !== undefined) { m.roughnessMap = null; m.metalnessMap = null; m.metalness = 0.05; m.roughness = 0.62 }
    if (TOUCH) m.normalMap = null;
    m.transparent = false; m.depthWrite = true; m.side = THREE.FrontSide;
    m.onBeforeCompile = sh => { sh.uniforms.rimC = { value: rc }; sh.uniforms.gradeC = { value: GRADE };
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 rimC;uniform vec3 gradeC;\nvoid main() {')
        .replace('#include <map_fragment>', '#include <map_fragment>\n{float gl=dot(diffuseColor.rgb,vec3(0.299,0.587,0.114));diffuseColor.rgb=mix(diffuseColor.rgb,gl*gradeC,0.28);}')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float rf=1.0-abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=rimC*rf*rf*rf*0.8;}') };
    m.customProgramCacheKey = () => 'cast'; m.needsUpdate = true });
}
// load a model, measure it in its first pose and remember the scale for height h
export async function template(key, path, h, { rim = [0.3, 0.12, 0.08], boost = 1, optional = false, prepare = null } = {}) {
  const g = await (optional ? opt(path) : load(path)); if (!g) return null;
  const scene = g.scene; if (prepare) prepare(scene);
  scene.traverse(o => { if (o.isMesh) { o.castShadow = !TOUCH; o.receiveShadow = false; o.frustumCulled = false } });
  look(scene, rim, boost);
  const clips = {}; for (const c of g.animations) { const a = ALIAS[c.name] || c.name; if (!clips[a]) clips[a] = c; clips[c.name] = c }
  const probe = SU.clone(scene); const mx = new THREE.AnimationMixer(probe); const first = clips.idle || clips.walk || clips.run || g.animations[0];
  if (first) { mx.clipAction(first).play(); mx.update(0.01) } probe.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(probe, true); const k = h / Math.max(0.001, b.max.y - b.min.y);
  const t = TPL[key] = { scene, clips, k, y: -b.min.y * k, h }; return t;
}
// a live character from a template
export function rig(t) {
  const m = t.clips && Object.keys(t.clips).length ? SU.clone(t.scene) : t.scene.clone(true);
  m.scale.multiplyScalar(t.k); m.position.y = t.y;
  const root = new THREE.Group(); root.add(m);
  const c = { root, m, mx: Object.keys(t.clips).length ? new THREE.AnimationMixer(m) : null, acts: {}, cur: null, t };
  if (c.mx) for (const [n, clip] of Object.entries(t.clips)) c.acts[n] = c.mx.clipAction(clip);
  return c;
}
export function play(c, name, { fade = 0.15, once = false, ts = 1 } = {}) {
  const a = c.acts[name]; if (!a) return false;
  if (c.cur === a && !once) { a.setEffectiveTimeScale(ts); return true }
  a.reset(); a.setEffectiveTimeScale(ts); a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once; a.enabled = true; a.setEffectiveWeight(1);
  if (c.cur && c.cur !== a) a.crossFadeFrom(c.cur, fade, false); a.play(); c.cur = a; return true;
}
export const clipLen = (c, n) => c.acts[n] ? c.acts[n].getClip().duration : 1;
export function bone(c, re) { let h = null; c.m.traverse(o => { if (!h && o.isBone && re.test(o.name)) h = o }); return h }
