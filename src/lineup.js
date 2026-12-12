// Debug lineup (0.17.0): every character on a grey test pad, posed in every clip the game uses, seen from the game camera
// and close up. Open with ?lineup. Used for the polish audit: T-poses, sinking/floating, facing, missing weapons, popping.
import { THREE, S, R, cam } from './core.js';
import { TPL, rig, play } from './cast.js';
import { P, newRig } from './actors.js';

const KEYS = ['hero', 'worker', 'officer', 'cop', 'runner', 'trooper', 'stalker', 'drone', 'boss'];
// the clips each character is asked to play in the game (see actors.js BRAIN / melee / makePlayer)
const USES = {
  hero: ['R Idle Aiming', 'R Run Forward', 'R Run Backward', 'R Run Left', 'R Run Right', 'Roll Behind Cover', 'R Death From The Front'],
  worker: ['walk', 'attack', 'hit', 'die'], officer: ['walk', 'attack', 'hit', 'die'], cop: ['walk', 'run', 'attack', 'hit', 'die'],
  runner: ['run', 'attack', 'hit', 'die'], trooper: ['walk', 'run', 'shoot', 'hit', 'die'], stalker: ['run', 'hit', 'die'],
  drone: ['idle', 'hit', 'die'], boss: ['walk', 'run', 'roar', 'throw', 'hit', 'die']
};
const PAD = { x: 0, z: 120 };
let pad = null;
function ensurePad() {
  if (pad) return; pad = new THREE.Group();
  const g = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x5a5e66, roughness: 0.9 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  const grid = new THREE.GridHelper(40, 40, 0x8a8f99, 0x6b7079); grid.position.y = 0.005;
  pad.add(g, grid); pad.position.set(PAD.x, 0, PAD.z); S.add(pad);
}
const RIGS = {};
function getRig(key) { if (RIGS[key]) return RIGS[key]; const c = key === 'hero' ? P.c : newRig(key); RIGS[key] = c; return c }
// pose one character in one clip at fraction f of the clip, report foot height and whether the clip exists
export function pose(key, clip, f = 0.3) {
  ensurePad(); const c = getRig(key); if (!c) return null; const t = TPL[key];
  if (c.root.parent !== S) S.add(c.root);
  c.root.position.set(PAD.x, key === 'drone' ? 1.2 : 0, PAD.z); c.root.rotation.set(0, 0, 0); c.root.visible = true;
  const a = c.acts[clip]; const has = !!a;
  if (c.mx) { c.mx.stopAllAction(); if (a) { a.reset(); a.enabled = true; a.setEffectiveWeight(1); a.setEffectiveTimeScale(1); a.play(); c.mx.setTime(a.getClip().duration * f) } else c.mx.update(0) }
  c.root.updateMatrixWorld(true);
  // lowest and highest skinned vertex positions are expensive; use the bones instead
  let lo = 1e9, hi = -1e9; const v = new THREE.Vector3(); c.root.traverse(o => { if (o.isBone) { o.getWorldPosition(v); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y) } });
  const box = new THREE.Box3().setFromObject(c.root, true);
  return { key, clip, has, dur: a ? +a.getClip().duration.toFixed(2) : 0, boneLo: +lo.toFixed(3), boneHi: +hi.toFixed(3), boxLo: +box.min.y.toFixed(3), boxHi: +box.max.y.toFixed(3), speed: a && a.getClip().userData ? +(a.getClip().userData.speed || 0).toFixed(2) : 0 };
}
export function hideAll() { for (const k in RIGS) { const c = RIGS[k]; if (k !== 'hero') S.remove(c.root) } }
// render the pad from the game camera (high, 52 degrees) or close up at the side, return a JPEG data URL
const _cam = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
export function shot(view = 'game', w = 360, h = 360, key = '') {
  const c = RIGS[key]; const tall = c && TPL[key] ? TPL[key].h : 1.8;
  _cam.aspect = w / h; _cam.updateProjectionMatrix();
  if (view === 'game') { _cam.fov = 40; _cam.position.set(PAD.x, PAD.z ? 17.5 * 0.45 : 0, PAD.z + 10.8 * 0.45); _cam.position.y = 17.5 * 0.45; _cam.lookAt(PAD.x, 0.6, PAD.z) }
  else if (view === 'side') { _cam.fov = 35; const d = tall * 2.2; _cam.position.set(PAD.x + d * 0.75, tall * 0.55, PAD.z + d * 0.65); _cam.lookAt(PAD.x, tall * 0.5 + (key === 'drone' ? 1.2 : 0), PAD.z) }
  else { _cam.fov = 35; const d = tall * 2.2; _cam.position.set(PAD.x, tall * 0.55, PAD.z + d); _cam.lookAt(PAD.x, tall * 0.5 + (key === 'drone' ? 1.2 : 0), PAD.z) }
  _cam.updateProjectionMatrix(); _cam.updateMatrixWorld();
  const old = R.getSize(new THREE.Vector2()), pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(w, h, false);
  R.render(S, _cam); const url = R.domElement.toDataURL('image/jpeg', 0.82);
  R.setSize(old.x, old.y, false); R.setPixelRatio(pr); return url;
}
export function info() { return KEYS.map(k => ({ key: k, has: !!TPL[k], clips: TPL[k] ? Object.keys(TPL[k].clips).filter(n => !/\|/.test(n)) : [], uses: USES[k] })) }
export const LINEUP = { KEYS, USES, pose, shot, hideAll, info };
