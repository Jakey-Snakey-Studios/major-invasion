// Recorded sounds only (see CREDITS.md). Every name snd() uses is in SFX so it preloads.
import { CAM } from './core.js';
const AC = new (window.AudioContext || window.webkitAudioContext)();
const master = AC.createGain(); master.gain.value = 0.9; master.connect(AC.destination);
const BUF = {};
const SFX = ['shot', 'shot2', 'pistol', 'shell', 'reload', 'rack', 'boom', 'sub', 'hurt', 'adie', 'agrunt', 'ashot', 'ashot2', 'splat', 'squish', 'ping', 'punch', 'swish', 'beam', 'jet', 'ship', 'ufo', 'bigshot', 'crumble', 'static'];
export const loadSfx = () => Promise.all(SFX.map(n => fetch('sfx/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(d => BUF[n] = d).catch(() => {})));
const recent = {};
// x,z: world position for a little stereo spread and distance falloff around the camera target
export function snd(n, { vol = 1, rate = 1, det = 0.1, x = null, z = null, gap = 0.03 } = {}) {
  const b = BUF[n]; if (!b || AC.state !== 'running') return;
  const now = AC.currentTime; if (recent[n] && now - recent[n] < gap) return; recent[n] = now;
  const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * (1 + (Math.random() - .5) * det);
  const g = AC.createGain(); let v = vol;
  if (x !== null) { const dx = x - CAM.x, dz = z - CAM.z, d = Math.hypot(dx, dz); v *= Math.max(0.15, 1 - d / 45);
    if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, dx / 22)); s.connect(g).connect(p).connect(master) } else s.connect(g).connect(master) }
  else s.connect(g).connect(master);
  g.gain.value = v; s.start();
}
// two tracks that start fast (Jacob prefers short intros): the fight, then the boss
const TR = { fight: new Audio('music/gritty_assault.mp3'), boss: new Audio('music/intense_fight.mp3') };
for (const a of Object.values(TR)) { a.loop = true; a.volume = 0; a.preload = 'auto' }
let cur = null, want = 0.22;
export function music(name) { if (cur === TR[name]) return; const old = cur; cur = name ? TR[name] : null; if (cur) { cur.currentTime = 0; cur.play().catch(() => {}) } fade(old, cur) }
function fade(old, nu) { let t = 0; const id = setInterval(() => { t += 0.05; if (old) old.volume = Math.max(0, want * (1 - t)); if (nu) nu.volume = Math.min(want, want * t); if (t >= 1) { clearInterval(id); if (old) old.pause() } }, 50) }
export function unlock() { if (AC.state !== 'running') AC.resume(); if (cur && cur.paused) cur.play().catch(() => {}) }
export function setMusicVol(v) { want = v; if (cur) cur.volume = v }
// pause and settings (0.16.0): everything stops while paused; sound and music levels persist
let paused = false, musicOn = true;
export function pauseAudio(on) { paused = on; if (on) { if (AC.state === 'running') AC.suspend(); if (cur) cur.pause() } else { AC.resume(); if (cur && musicOn) cur.play().catch(() => {}) } }
export function setSfxVol(v) { master.gain.value = 0.9 * v }
export function setMusicOn(on) { musicOn = on; want = on ? 0.22 : 0; if (cur) { cur.volume = want; if (!on) cur.pause(); else if (!paused) cur.play().catch(() => {}) } }
