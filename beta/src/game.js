// Major Invasion: the mission loop (Helldivers 1 bones). Drop in, hold Hollis & 9th through four waves and the
// Marauder, call stratagems, then hold the landing zone until the dropship takes you out.
import { THREE, $, S, R, cam, TOUCH, PHONE, SHOWCASE, rnd, clamp, angDiff, CLOCK, CAM, LOAD, draw, stepCam, stepLater, clearLater, later, shake, shotCam, timeScale, lowerRes, glowTex } from './core.js';
import { AUDIO, loadSfx, snd, music, unlock, pauseAudio, sleepAudio, setSfxVol, setMusicOn, ambience, stepAmbience } from './audio.js';
import { initFX, stepFX, beginFX, clearFX, FX, explosion, ring, flash } from './fx.js';
import { W, buildLevel, lights, bakeLamps, stepWorld, aimTorch, flow, blastProps, stepProps, collide, blocked, resetBarrels } from './world.js';
import { loadCast, heavyHud, giveGun, dropGun, holdIK, groundBody, makePlayer, resetPlayer, P, stepPlayer, EN, spawn, alive, stepEnemies, damage, clearEnemies, hurtPlayer, setHooks, warmPools, unwarm, stepPickups, clearPickups, PK, CRAFT, IN_AIMDIST, muzzlePos, aimTwist, NADE, pullPin, throwNade, fragNow, cancelNade, previewNade, nadeTarget } from './actors.js';
import { TPL, rig, play as playClip, unifyWorld } from './cast.js';
import { LINEUP } from './lineup.js';
import { loadHorde, drawHorde, HMAX } from './horde.js';
import { MISSIONS, MBY, bestStars, totalStars, unlocked, score, mmss, starRow } from './missions.js';

export const VERSION = '0.36.4';
export const CHANGES = [
  ['0.36.2 Steady Glow', 'Lights, laser sights, smoke and spray look the same at any frame rate', 'Controller aim turns at the same speed at any frame rate'],
  ['0.36.1 Speed Pass', 'No more 60 fps limit on PC: the game runs at your screen\'s refresh rate, well over 100 fps in Horde Night on the RTX.', 'The moon\'s shadow is redrawn every other frame and the picture tops out at 1.5x sharpness on high-DPI screens (was 2x), so there is headroom for the horde.'],
  ['0.36.0 PC First', 'Built for the PC now: sharper picture and shadows on desktop, a bigger horde (up to 440 on screen, measured smooth to 460 on the RTX), a steady 60 fps cap on fast screens, key hints on the Frag and Dash plates, and a larger HUD at 1440p. Touch play is unchanged.'],
  ['0.35.1 Hidden Pointer', 'Mouse pointer hides once a controller or light gun is used; moving the mouse brings it back.'],
  ['0.35.0 Controller Support', 'Play a whole mission on an Xbox or PlayStation controller: left stick moves, right stick aims (with the same auto-aim as the touch stick), the right trigger fires, A or the left trigger rolls, X reloads, RB or LB throws a frag and Start pauses',
    'Every screen works on the pad: the D-pad or left stick moves a glowing frame, A presses, B goes back. Start on the title opens the missions, and B on the results screen goes to the mission list',
    'The title screen and the pause menu show the controller buttons once you pick up the pad'],
  ['0.34.1 Clean Pickups', 'Heavy weapons on the ground no longer clip into walls, cars, barriers or bodies: a drop is pushed clear of anything solid, and the gun spins inside its ring', 'The light column over a heavy weapon is now a short soft glow that fades upward, instead of a tall bright cone', 'Concrete barriers block where they stand: their collision was turned sideways, so you could walk through their ends'],
  ['0.34.0 Cleaner Fights', 'Fewer pickups: no more ammo drops (the rifle never runs out now), and health and frags are rarer, with at most two on the street at once. Heavy weapons drop a bit more often.',
    'Strike and Supply are gone.', 'Frags aim themselves at the biggest bunch of zombies in range and go off the moment they hit something. Tap Frag to throw.',
    'Arrows on the edge of the screen point to supply crates, the hold circle, heavy weapons on the ground and zombies coming from off screen.',
    'Horde Night: 10 seconds to get ready instead of 45.', 'Fixed: some zombies slid along without walking.',
    'New street cars (real models, in place of the blobby ones), and a broken factory wall on the east side is fixed.'],
  ['0.33.3 Turn Card Fix', 'Fixed: on an iPhone Home Screen icon, the Turn Your Phone Sideways card could come up the wrong height after turning the phone (cut off, with the game showing under it). It now always covers the whole screen.'],
  ['0.33.2 Quiet Exit', 'Fixed: the game now goes silent when you leave it or switch apps on iPhone and iPad (the burning-car sound kept playing). It also stays silent while the game is paused. Fixed: the minigun sound. Every round now cracks (it was capped at a few sounds a second), and the other guns no longer lose shots in a long fight.'],
  ['0.33.1 Smoother', 'Fixed: pickups no longer flicker (their glow is steady now). Fixed: small stutters in fights. The last few shaders that compiled mid-fight (shadows and blood splats) now compile on the loading screen, and a street light knocked down by a blast only relights its own patch of street instead of the whole block.'],
  ['0.33.0 Props', 'The last graphics pass: props. Real dumpsters behind the shops, a chain-link fence around the crash lot, brick piles and spilled concrete slabs where things came down, and weeds through the dirt. The concrete barriers are weathered grey instead of glowing white, the pale lumps of rock are gone, and the hydrants no longer sit on a white square.'],
  ['0.32.0 The Block', 'The third graphics pass: the buildings and lots. Every shop roof has gravel, a metal-capped parapet, a rooftop air unit with fans and a duct, a pair of real condenser units, an access hatch, vent stacks and skylights. The plaster shops keep their own paint colour (they all came out orange). The checkpoint lot is poured in concrete slabs, the plaza has big concrete pavers and the parking bays have wheel stops.'],
  ['0.31.0 Streets', 'The second graphics pass: the ground. Worn road paint with a double yellow centre line, lane lines, stop lines and zebra crossings. Concrete sidewalk slabs, real curbs and gutters, and scattered puddles. The ground mist is much fainter. Every street light now hangs over the road with its glow under the lamp head.'],
  ['0.30.0 Street Lights', 'The first graphics pass: lighting. A darker night lit by the street lights, with warm pools, dark gaps and real shadows from the buildings and cars. Wet streets catch the light, a thin mist drifts along the road, the torch is brighter, and a soft light follows Brannigan. Knock a lamp down and its light goes out. Smoke is grey now, not black.'],
  ['0.29.0 Horde Night', 'A new mission, Horde Night (second in the list, open from the start): 45 seconds to get ready, then a horde of hundreds pours down one street and later flanks you from a side street. Keep moving, steer it past the fuel barrels and frag the packs', 'The horde size fits your device: it grows while the game runs smoothly and eases back if frames slow, and it remembers what your device can take', 'Horde Test on the title screen now tests the horde (60 to 220 zombies on iPad, up to 340 on a computer)', 'Fixed: a multi-kill or a big blast can only slow time once every few seconds'],
  ['0.28.0 Missions', 'Deploy now opens six short missions, each with one clear goal: survive two waves, hold the crossroads, grab six supply crates against the clock, a shotgun-only kill count, two minutes of minigun mayhem, and the full night (Last Block)', 'Every mission scores 1 to 3 stars (finish it, then two challenges such as a time or a damage limit). Stars unlock the next missions and your best is saved, with Retry and Next Mission on the results screen', 'Heavy weapons now drop on a timer in every mission, so you keep swapping guns, and red fuel barrels on the corners blow up when shot and set off the barrels next to them'],
  ['0.27.2 No More Stutters', 'Fixed the hard stutters: the game was building new zombies and recompiling the look of the whole street in the middle of fights. Everything is now prepared on the loading screen'],
  ['0.27.1 Home Screen Fix', 'Fills the whole iPhone screen when played from the Home Screen, with no black strip along the bottom'],
  ['0.27.0 Heavy Weapons', 'Every pickup gun is a heavy upgrade: a full-auto shotgun, a .50 cal whose rounds punch through zombies, and a minigun that spins up and shreds (it replaces the RPG). A heavy weapon drops near you at the start of every wave, under a gold light. Pickups glow on the ground in their colour and blink before they vanish. A crashed bus, an armored truck, an ambulance and a police car replace the alien wrecks, and the invisible walls by the crates and trash heaps are gone'],
  ['0.26.0 Bigger Hordes', 'The horde grows to fit your device: while the game runs smoothly, more zombies come at once (up to 24 on iPad and phone, 40 on a computer) and waves get up to half again as big. If frames slow, it eases back straight away, and it remembers what your device can take'],
  ['0.25.1 Faster Download', 'The street, the buildings and the props download in less than half the size, with the same look'],
  ['0.25.0 Zombies Only', 'Zombies only for now: the alien troopers and drones are gone (they held their rifles wrong and froze in a T-pose when they died), and zombies fill their places in every wave',
    'True colours: the coloured glow that turned zombies red, the hero white and aliens green is gone; every character keeps a faint neutral edge light'],
  ['0.24.0 Horde Test', 'Horde Test button on the title screen: it holds 12, 20, 30, 40 and 50 zombies on the street in turn and times every frame on your own device',
    'The results card shows how many zombies stay smooth on that device, next to the game\'s current limit, and Copy Results sends them to Claude'],
  ['0.23.0 Real Guns', 'Realistic guns that match the rifle: a Remington 870 pump shotgun, an M249 machine gun and an RPG-7',
    'Each one is real size with the hands on its real grips, and the RPG rides up on his shoulder',
    'Lighter downloads: the three guns are about half a megabyte together'],
  ['0.22.0 Night Lights', 'A brighter night: the street, the cars and the horde read clearly instead of dark blue on dark blue', 'Brannigan carries a rifle torch that lights the way he aims', 'Colour tells you who is who: Brannigan has a cool white edge, zombies a red one, aliens green', 'A higher camera: tall lamp posts no longer lean across the screen', 'The black squares on the road are gone (patched-asphalt decals), and fewer tyre marks'],
  ['0.21.0 Gun Hold', 'Brannigan holds his guns properly: stock in the shoulder, right hand on the grip, left hand on the handguard, the barrel level',
    'No more rifle in his face: the gun sits at chest height and he looks along the barrel, standing, running and strafing',
    'Every gun (rifle, shotgun, machine gun, rocket launcher) uses the same hold'],
  ['0.20.0 Brannigan\'s Guns', 'Weapon drops: a shotgun, a machine gun and a rocket launcher fall from the horde (a glowing blue pickup); walk over one to swap it in until its ammo runs out, then the rifle comes back',
    'Shotgun: nine pellets, a pump between shots, knocks zombies off their feet up close. Machine Gun: 160 rounds, slows you a little. Rocket: six rounds, bursts on the first thing it hits (keep your distance)',
    'Running fixed: Brannigan no longer slides forward and snaps back every stride',
    'The rifle hits harder: two rounds drop a walker, a flash on every hit, more stagger and a bigger shove per shot'],
  ['0.19.0 Brannigan', 'You play Brannigan now: the leather-jacket brawler from Knuckle Row takes over from the resistance rifleman',
    'His own Mixamo rig carries the rifle moves: shouldered aim, eight-way running, deaths that land on the street',
    'Lighter on phones: his model loads in about half a megabyte'],
  ['0.18.1 Touch Controls', 'Reload, Frag and Dash sit in an arc around your right thumb, bigger, with your frag count and dash charges on the buttons',
    'Strike and Supply show the seconds left and stay readable while they recharge'],
  ['0.18.0 Street Upgrade', 'Two new buildings you can enter and blow open: a laundromat on the plaza and a hardware store by the crash site',
    'Trash bags and boxes heaped against the walls, utility boxes on the kerbs, crates and jerrycans at the checkpoint, AC units on the rooftops',
    'Real-world pickups: a steel ammo can, a first-aid case and a wooden supply crate'],
  ['0.17.0 Polish', 'Feature freeze: nothing new, the shooting is untouched. Everything that was there is finished or cut',
    'Characters: every enemy checked clip by clip. Bodies no longer hang in the air after dying, the alien troopers carry their rifles, the hero dashes instead of a roll that tore the rifle from his hands, and every character casts the same real shadow',
    'The stalker is cut: its animation sank into the street and it had no hit or death',
    'One look: every surface goes through one material pass (no shiny or plastic outliers), a cooler moonlit grade, lamp light falls under the lamps',
    'The street: tyre marks, patched asphalt, grime streaks on the walls, alien growth spreading from the crash site, flashing emergency lights at the police line',
    'Sound rebuilt from real recordings: layered rifle shots with a street echo, brass, surface hits (concrete, metal, cars, glass, flesh, alien), a voice for each enemy type, the Marauder\'s footsteps, explosions that push everything else down, a night-city bed with wind, fire and the crash-site hum, and menu clicks',
    'Music: Holst\'s Mars, the Bringer of War (a public domain band recording), cut to start in the thick of it',
    'Touch: at most 12 enemies at once (was 16) to keep fights smooth'],
  ['0.16.0 Squared Away', 'Pause menu: the button under the objective, Esc or P, or a controller\'s Menu button. Resume, Restart, Settings (motion, sound, music) and Quit. The game pauses itself when you switch away',
    'Your soldier is fixed: real rifle animations (Mixamo Pro Rifle Pack) on the Meshy rifleman, the rifle held in both hands and shouldered, eight-way running, the barrel lines up with your aim',
    'No drop pod and no reinforcements: one life, death is death',
    'Grenades: hold to aim with an arc and a blast ring, the fuse burns while you hold (cook it, but not too long), it bounces and rolls, a dust shockwave on the blast. On touch, press Frag and drag out to aim; tap for a quick throw',
    'Doors: glass doors on every building swing open for you and for the invaders, and a blast blows them off',
    'Pacing: gentler first waves, a breather between waves that patches you up and readies a resupply, a countdown to the next wave, no long stretches of empty street, shorter extraction hold',
    'Faster in big fights: the horde uses soft shadows and isn\'t drawn off screen; textures load up front so a new enemy type doesn\'t stutter'],
  ['0.15.0 Buildings', 'Three buildings on the block: a diner, a pharmacy and an auto repair garage, with storefront windows, doors, signs, awnings and furnished rooms you can fight through', 'XCOM 2 style destruction: blasts crack walls, then knock them down to rubble; cover drops from full to waist-high to none and enemies path through the gaps; knock out enough walls and the roof caves in', 'Step inside or behind a building and its roof fades and the walls drop to waist height, so you never lose sight of yourself', 'New street detail: power poles with sagging wires, sandbag nests, scaffolding, a fenced garage yard, newspaper boxes and rubble piles', 'Benchmark now also blows open a building wall'],
  ['0.14.1 Benchmark', 'Benchmark button on the title screen: a 45 second auto-played fight with a big wave and an airstrike, then a results card (frame rate, slowest frames, hitches) measured on your own device'],
  ['0.14.0 Street Level', 'Movement fixed: animations no longer slide and snap back, legs follow your movement while the chest aims, feet match your speed', 'A real rifle-ready stance, rifle held in both hands', 'The giant white light is gone (a runaway explosion light)', 'New street: Meshy street lights, parked cars in real colours, benches, bus stops, bins, cones, raised planters, an asphalt car park and a concrete checkpoint', 'Smoother explosions, cleaner roads, closer camera, the airstrike jet no longer fills the screen, harder-hitting drop-in'],
  ['0.13.1 Smooth And Clean', 'Every street prop and enemy rebuilt light for a top-down camera: about a quarter of the triangles', 'Gun light no longer strobes or bleaches the street: one steady muzzle glow while firing', 'Same shadows on every device, every enemy animates every frame, no blurry resolution drop', 'Cover posts are clean concrete barriers; burnt cars settle as blackened shells'],
  ['0.13.0 Rebuild', 'One lean top-down game: the side-scroller, isometric test, street shooter and vehicle mode are gone',
    'You play the Meshy resistance rifleman, the same look as the invaders, rifle seated on the hand',
    'Snappier feel: instant shots, tracers, recoil, brass, gunsmoke, hit-stop on kills, roll dodge',
    'Every enemy shows its attack first: lunge rings, alien aim lasers, stalker leap lines, Marauder slam and charge lanes',
    'XCOM-style destruction: sandbags and barriers break down in stages, cars blow up and chain, lamps topple, hydrants burst, storefronts blow open',
    'Shot cam: slow motion and a punch-in on multi-kills, airstrikes and the boss kill',
    'Night look on every device: sodium lamps, cold sky, alien green for every alien threat',
    'About 22 MB to download, a third of the draw calls']
];
// 0.26.0: the alive cap adapts to the device. It starts at the old fixed cap (0.17.0: touch 12, 16 pushed fights past 100 draw calls),
// climbs by 2 while 95% of frames hold 60 fps and the cap is what's holding the horde back, and drops by 4 the moment frames slow.
// The device's last good cap is remembered, so the next run starts close to it.
const CAP_MIN = TOUCH ? 12 : 22, CAP_MAX = TOUCH ? 24 : 40, CAP_KEY = 'mi-cap';
let CAP = (() => { try { const v = +localStorage.getItem(CAP_KEY); return v ? Math.max(CAP_MIN, Math.min(CAP_MAX, v - 4)) : CAP_MIN } catch (e) { return CAP_MIN } })();
const capFT = []; let capT = 0;
function stepCap(raw) {
  if (!(raw > 0 && raw < 0.25)) return;  // skip odd frames: a clock step back, or the return from another app
  capFT.push(raw * 1000); capT += raw; if (capT < 2) return;
  const f = capFT.sort((a, b) => a - b), p95 = f[Math.floor(f.length * 0.95)] || 0; capFT.length = 0; capT = 0;
  const was = CAP;
  if (p95 > 24) CAP = Math.max(CAP_MIN, CAP - 4);
  else if (p95 <= 18 && alive() >= CAP - 2 && G.queue.length) CAP = Math.min(CAP_MAX, CAP + 2);
  if (CAP !== was) { G.cap = CAP; try { localStorage.setItem(CAP_KEY, CAP) } catch (e) {} }
}
// four waves, then the Marauder; each entry is [type, count]
const WAVES = [  // 0.16.0: one life, so a gentler first two waves and a steeper finish (was 26/52/71/90 enemies)
  [['walker', 16], ['runner', 4]],
  [['walker', 20], ['runner', 6], ['trooper', 4], ['stalker', 2]],
  [['walker', 22], ['runner', 8], ['trooper', 5], ['drone', 3], ['stalker', 2]],
  [['walker', 26], ['runner', 10], ['trooper', 7], ['drone', 4], ['stalker', 4]]
];
const RELAX = 11;  // the breather between waves: patch up, resupply is ready, a countdown to the next wave
export const G = { state: 'load', wave: 0, queue: [], podT: 0, relax: 0, phase: 'wave', boss: null, lz: null, hold: 0, t0: 0, multi: [], strat: { air: 0, sup: 0 }, showcase: SHOWCASE, bot: SHOWCASE, manual: false };
document.documentElement.classList.toggle('sc', SHOWCASE);
const IN = { mx: 0, mz: 0, ax: 0, az: -1, fire: false, dash: false, frag: false, reload: false };

// ---------- hooks from the actors ----------
setHooks({
  onKill(e, blast) { if (blast && G.ms) G.ms.bk++; G.multi.push(CLOCK.t); G.multi = G.multi.filter(t => CLOCK.t - t < 0.6); if (G.multi.length >= (e.D.horde ? 7 : 4) && CLOCK.t > (G.scT || 0)) { shotCam(e.x, e.z, 0.6); G.scT = CLOCK.t + 5; G.multi.length = 0 }
    if (e.type === 'boss') { shotCam(e.x, e.z, 1.4); explosion(e.x, e.z, 1.6); later(0.3, () => explosion(e.x + 1.5, e.z - 1, 1)); G.boss = null; later(2.2, startExtract) } },
  onPlayerHit() { $('hurt').classList.remove('on'); void $('hurt').offsetWidth; $('hurt').classList.add('on') },
  onPlayerDown() { later(2.4, lose) },  // death is death (0.16.0): no reinforcements
  onGun(name) { banner(name, 'Picked Up') },
  horde(x, z) { for (let i = 0; i < 8; i++) queue('walker', 1, true) },
  blast
});
// one blast for everything: enemies, the player, destructibles (with car chain reactions)
function blast(x, z, r, dmg, skip = null, carChain = false, enemyFire = false, self = 1) {
  let killed = 0;
  if (!enemyFire) for (const e of EN) { if (!e.alive) continue; const d = Math.hypot(e.x - x, e.z - z); if (d < r + e.r) { const k = 1 - d / (r + e.r), dx = (e.x - x) / (d || 1), dz = (e.z - z) / (d || 1); const was = e.alive; damage(e, dmg * (0.35 + 0.65 * k), dx, dz, 3, true); if (was && !e.alive) killed++ } }
  const pd = Math.hypot(P.x - x, P.z - z); if (pd < (enemyFire ? r : r * 0.7)) hurtPlayer((enemyFire ? dmg : dmg * 0.35 * self) * (1 - pd / r * 0.6), (P.x - x) / (pd || 1), (P.z - z) / (pd || 1));
  blastProps(x, z, r, dmg, { blast }, skip);
  if (killed >= 3 && CLOCK.t > (G.scT || 0)) { shotCam(x, z, 0.55); G.scT = CLOCK.t + 4 }  // 0.29.0: at most one slow-motion beat every few seconds (a horde gives one every blast)
}

// ---------- the director: pods from the street mouths, an alive cap, relax between waves ----------
function queue(type, n, front = false) { for (let i = 0; i < n; i++) (front ? G.queue.unshift(type) : G.queue.push(type)) }
function startWave(i) { G.wave = i; G.phase = 'wave'; G.queue = []; const big = 1 + 0.5 * (CAP - CAP_MIN) / (CAP_MAX - CAP_MIN); // 0.26.0: up to 50% bigger waves on a device that holds a bigger horde
  for (const [t, n] of WAVES[i]) queue(t, Math.round(n * big)); for (let k = G.queue.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [G.queue[k], G.queue[j]] = [G.queue[j], G.queue[k]] }
  if (i > 0) heavyDrop(); // 0.27.0: every wave after the first drops a heavy weapon a few steps away, marked with a gold light column
  G.podT = i === 0 ? 2.5 : 0.5; banner('Wave ' + (i + 1), i === 0 ? (G.m.id === 'last' ? 'Hold Hollis & 9th' : G.m.name) : 'More Coming'); hud() }
// a heavy weapon 4.5 to 8 m from you on open ground (the mission's weapon if it has one)
function heavyDrop() { for (let k = 0; k < 16; k++) { const a = rnd(0, 6.283), d = rnd(4.5, 8), x = clamp(P.x + Math.sin(a) * d, -36, 36), z = clamp(P.z + Math.cos(a) * d, -36, 36); if (!blocked(x, z)) { dropGun(x, z, G.m.gun); return } } }
function spawnPoint() {
  // 20-28 m from you, off screen when possible, on open ground (pods walk in from just out of view)
  let best = null, bs = -1;
  for (let k = 0; k < 14; k++) { const a = rnd(0, 6.283), d = rnd(14, 19), x = clamp(P.x + Math.sin(a) * d, -38.5, 38.5), z = clamp(P.z + Math.cos(a) * d, -38.5, 38.5);
    if (blocked(x, z)) continue; const off = Math.abs(x - CAM.x) > 19 || z < CAM.z - 13 || z > CAM.z + 12; const s = (off ? 2 : 0) + Math.min(1, Math.hypot(x - P.x, z - P.z) / 18) + Math.random() * 0.4; if (s > bs) { bs = s; best = [x, z] } }
  return best || W.spawns[(Math.random() * W.spawns.length) | 0];
}
function stepDirector(dt) {
  if (G.phase === 'wave' || G.phase === 'boss' || G.phase === 'extract') {
    let near = 0; for (const e of EN) if (e.alive && Math.abs(e.x - P.x) < 7 && Math.abs(e.z - P.z) < 7) near++;
    G.podT -= dt * (P.hp < 35 && G.phase === 'wave' ? 0.45 : 1) * (near > 7 ? 0.3 : 1) * (alive() < 4 ? 3 : 1); // peak fade: ease off while you're hurt or swamped; build-up: no dead air when the street is empty // peak fade (Left 4 Dead's Director): ease off while you're hurt
    if (G.podT <= 0 && G.queue.length && alive() < CAP) { const [x, z] = spawnPoint(); const n = Math.min(G.queue.length, CAP - alive(), 3 + ((Math.random() * 3) | 0));
      for (let i = 0; i < n; i++) { const t = G.queue.shift(); spawn(t, x + rnd(-2, 2), z + rnd(-2, 2)) } G.podT = rnd(1.6, 3.4) * (G.phase === 'extract' ? 0.7 : 1) }
    if (G.endless && G.queue.length < 8) refill();
    if (G.phase === 'wave' && !G.endless && !G.queue.length && alive() <= 2) { G.phase = 'relax'; G.relax = RELAX; G.strat.sup = 0; banner('Wave Cleared', G.wave < G.m.waves - 1 ? 'Patch Up' : G.m.boss ? 'Something Big Is Coming' : 'Last One Down'); hud() }
  }
  if (G.phase === 'relax') { G.relax -= dt; if (!P.dead) P.hp = Math.min(P.max, P.hp + dt * 3.5);  // field dressing: up to about +38 over the breather
    if (G.relax <= 0) { if (G.wave < G.m.waves - 1) startWave(G.wave + 1); else if (G.m.boss) startBoss(); else missionEnd(true) } }
  if (G.phase === 'extract') stepExtract(dt);
  if (G.phase === 'prep' || G.phase === 'horde') stepHordeNight(dt);
}
// ---------- Horde Night (0.29.0): get ready, then a horde pours down one street and later flanks from another ----------
// Days Gone's horde fights are won in the preparation and by running the horde through narrow streets; here the 45 s
// before it arrives are for the weapon drop and the barrels. The horde cap adapts like CAP: it grows while 95% of frames
// stay under 18 ms and drops fast past 24 ms; the device's last cap is saved. The total is twice the cap. No heavy weapon at the start: the first drops 25 s into the fight, then every 45 s
// (a Minigun's piercing rounds down one street ground a 320-zombie horde in 50 s without a scratch in the bot test).
/* 0.36.0 PC first: desktop horde 180 to 440 (was 140 to 320), starting at 280; new key so old desktop caps don't hold it back */
const HC_MIN = TOUCH ? 80 : 180, HC_MAX = Math.min(HMAX - 20, TOUCH ? 220 : 440), HC_KEY = TOUCH ? 'mi-hcap' : 'mi-hcap-pc';
let HCAP = (() => { try { const v = +localStorage.getItem(HC_KEY); return v ? clamp(v - 20, HC_MIN, HC_MAX) : TOUCH ? 120 : 280 } catch (e) { return TOUCH ? 120 : 280 } })();
const hFT = []; let hT = 0;
function stepHCap(raw) {
  if (!(raw > 0 && raw < 0.25)) return; hFT.push(raw * 1000); hT += raw; if (hT < 2) return;
  const f = hFT.sort((a, b) => a - b), p95 = f[Math.floor(f.length * 0.95)] || 0; hFT.length = 0; hT = 0; const was = HCAP;
  if (p95 > 24) HCAP = Math.max(HC_MIN, HCAP - 30); else if (p95 <= 18 && hAlive() >= HCAP - 10 && G.hq > 0) HCAP = Math.min(HC_MAX, HCAP + 20);
  if (HCAP !== was) try { localStorage.setItem(HC_KEY, HCAP) } catch (e) {}
}
export const hAlive = () => { let n = 0; for (const e of EN) if (e.alive && e.D.horde) n++; return n };
const MOUTHS = [[0, -39, 'North'], [0, 39, 'South'], [-39, 0, 'West'], [39, 0, 'East']];
function startHorde() {
  const far = MOUTHS.slice().sort((a, b) => Math.hypot(b[0] - P.x, b[1] - P.z) - Math.hypot(a[0] - P.x, a[1] - P.z) + rnd(-20, 20));
  G.hm = far[0]; G.h2 = far.find(m => (m[0] === 0) !== (G.hm[0] === 0));   // the flank comes from a side street, never straight behind you
  G.flank = false; G.phase = 'prep'; G.prep = G.m.prep; G.htot = G.hq = Math.round(HCAP * 2); G.hs = 0; G.wave = 0;
  P.frags = Math.max(P.frags, 5); G.ms.dropT = G.prep + 25; banner('Horde Night', 'It Is Coming From The ' + G.hm[2] + ' · Get Ready'); hud();
}
function hordeMouth() { let m = G.flank && Math.random() < 0.6 ? G.h2 : G.hm; if (Math.hypot(m[0] - P.x, m[1] - P.z) < 12) m = m === G.hm ? (G.h2 || G.hm) : G.hm; return m }
function stepHordeNight(dt) {
  if (G.phase === 'prep') { G.prep -= dt; const [mx, mz] = G.hm;
    if (G.prep < 14) { snd('rshriek', { vol: 0.35 + (14 - G.prep) * 0.04, x: mx * 0.6 + P.x * 0.4, z: mz * 0.6 + P.z * 0.4, gap: 0.9, max: 3, rate: rnd(0.75, 1.05) }); snd('zmoan', { vol: 0.4, x: mx, z: mz, gap: 0.7, max: 2, rate: 0.85 }); shake(dt * 0.05) }
    if (G.prep <= 0) { G.phase = 'horde'; banner('Here They Come', 'From The ' + G.hm[2]); shake(0.35); hud() } return }
  // a river, not a wall: 9 to 12 a second down the street while there's room under the cap; the flank (from a side street)
  // opens once 30% of the horde is down, and comes 30% faster
  G.hs = Math.min(4, G.hs + dt * (TOUCH ? 9 : 12) * (G.flank ? 1.3 : 1));
  if (G.htot - G.hq - hAlive() >= G.htot * 0.3 && G.hq > 0 && G.h2 && !G.flank) { G.flank = true; banner('They Are Flanking', 'From The ' + G.h2[2]) }
  while (G.hs >= 1 && G.hq > 0 && hAlive() < HCAP) { G.hs--; G.hq--; const [mx, mz] = hordeMouth(), sx = mz ? 1 : 0, sz = mx ? 1 : 0, l = rnd(-4.2, 4.2), b = rnd(0, 4);
    spawn('horde', mx + sx * l - Math.sign(mx) * b, mz + sz * l - Math.sign(mz) * b) }
  if (G.hq <= 0 && hAlive() === 0) missionEnd(true);
}
// endless missions keep the street full: walkers with runners mixed in, more runners as the clock runs
function refill() { const k = Math.min(0.45, 0.2 + (CLOCK.t - G.t0) / 600); for (let i = 0; i < 10; i++) queue(Math.random() < k ? 'runner' : 'walker', 1) }
// ---------- missions (0.28.0) ----------
const CRATES = [];
function stepMission(dt) {
  const m = G.m, ms = G.ms, secs = CLOCK.t - G.t0; if (P.dead) return;
  ms.dropT -= dt; if (ms.dropT <= 0) { ms.dropT = m.drop; heavyDrop() }  // the weapon-swap rhythm: a heavy weapon on a timer
  if (m.type === 'hold') { const z = m.zone, inside = Math.hypot(P.x - z.x, P.z - z.z) < z.r; if (inside) ms.hold += dt; ms.inside = inside;
    const c = inside ? [1, 0.82, 0.3] : [1, 0.45, 0.2]; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283 + CLOCK.t * 0.25; FX.glow.add({ x: z.x + Math.sin(a) * z.r, y: 0.15, z: z.z + Math.cos(a) * z.r, life: CLOCK.h, s0: 0.55, c, a0: 0.7, a1: 0.7 }) }
    if (ms.hold >= m.hold) missionEnd(true) }
  else if (m.type === 'crates') { for (let i = CRATES.length - 1; i >= 0; i--) { const c = CRATES[i];
      FX.lasers.add({ A: [c.x, 0, c.z], B: [c.x, 12, c.z], life: CLOCK.h, w: 0.3, c: [0.35, 0.7, 1], a: 0.4 }); FX.glow.add({ x: c.x, y: 0.3, z: c.z, life: CLOCK.h, s0: 2.4, c: [0.35, 0.7, 1], a0: 0.5, a1: 0.5 });
      if (Math.hypot(P.x - c.x, P.z - c.z) < 1.7) { S.remove(c.m); CRATES.splice(i, 1); ms.got++; snd('rack', { vol: 0.7 }); snd('ping', { vol: 0.7 }); P.spare = Math.min(P.maxSpare, P.spare + 1); banner('Crate ' + ms.got + ' Of ' + m.crates, ms.got < m.crates ? 'Keep Moving' : 'All Crates') } }
    if (ms.got >= m.crates) missionEnd(true); else if (secs > m.limit) missionEnd(false, 'Out Of Time') }
  else if (m.type === 'kills') { if (P.kills >= m.kills) missionEnd(true) }
  else if (m.type === 'timer') { if (secs >= m.time) missionEnd(true) }
}
function placeCrates(n) { const spots = [[-30, -6], [-8, -32], [30, -34], [33, 8], [10, 32], [-32, 30], [-20, -24], [24, 20], [-12, 14], [16, -14]].filter(([x, z]) => !blocked(x, z));
  for (let k = spots.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [spots[k], spots[j]] = [spots[j], spots[k]] }
  for (const [x, z] of spots.slice(0, n)) { const m = PK.crate ? PK.crate.clone(true) : new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 1.2), new THREE.MeshStandardMaterial({ color: 0x3c4a3a })); m.position.set(x, 0, z); m.rotation.y = rnd(0, 6); S.add(m); CRATES.push({ x, z, m }) } }
function clearCrates() { for (const c of CRATES) S.remove(c.m); CRATES.length = 0 }
function startBoss() { G.phase = 'boss'; const [x, z] = [0, -36]; G.boss = spawn('boss', x, z); banner('The Marauder', 'Bring It Down'); music('boss'); for (let i = 0; i < 6; i++) queue('walker', 1); hud(); $('boss').classList.add('on') }

// ---------- stratagems: thrown beacons ----------
const BEAC = [];
function callStrat(kind) {
  if (G.strat[kind] > 0 || P.dead || G.state !== 'play') return;
  G.strat[kind] = kind === 'air' ? 32 : 45; const d = clamp(IN_AIMDIST.v, 6, 16), tx = clamp(P.x + P.ax * d, -38, 38), tz = clamp(P.z + P.az * d, -38, 38);
  const b = { kind, x: tx, z: tz, t: 0, dx: P.ax, dz: P.az }; BEAC.push(b); snd('ping', { vol: 0.7 }); snd('radio', { vol: 0.45 });
  if (kind === 'air') later(2.2, () => airstrike(b)); else later(2.6, () => resupply(b));
}
function airstrike(b) {
  // the jet runs along the throw line, five bombs walk across the beacon
  if (CRAFT.jet) { const j = CRAFT.jet; j.visible = true; S.add(j); const a = Math.atan2(b.dx, b.dz); j.rotation.set(0, a, 0); JET.push({ m: j, x: b.x - b.dx * 40, z: b.z - b.dz * 40, dx: b.dx, dz: b.dz, t: 0 }) }
  snd('jet', { vol: 0.9 });
  for (let i = 0; i < 5; i++) later(0.35 + i * 0.13, () => { const x = b.x + b.dx * (i - 2) * 2.6 + rnd(-0.6, 0.6), z = b.z + b.dz * (i - 2) * 2.6 + rnd(-0.6, 0.6); explosion(x, z, 1.15); blast(x, z, 4.8, 220); if (i === 2) shotCam(x, z, 0.5) });
  later(1.2, () => BEAC.splice(BEAC.indexOf(b), 1));
}
const JET = [];
function resupply(b) {
  const crate = PK.crate ? PK.crate.clone(true) : new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 1.2), new THREE.MeshStandardMaterial({ color: 0x3c4a3a }));
  crate.position.set(b.x, 30, b.z); S.add(crate); DROPS.push({ m: crate, x: b.x, z: b.z, y: 30, v: -38, landed: false, b });
}
const DROPS = [];
function stepStrats(dt) {
  for (const k in G.strat) G.strat[k] = Math.max(0, G.strat[k] - dt);
  for (const b of BEAC) { b.t += dt; const blink = (Math.sin(b.t * 14) > 0 ? 1 : 0.5); const c = b.kind === 'air' ? [1, 0.3, 0.2] : [0.35, 0.7, 1];
    FX.lasers.add({ A: [b.x, 0, b.z], B: [b.x, 14, b.z], life: CLOCK.h, w: 0.3, c, a: 0.55 * blink }); FX.glow.add({ x: b.x, y: 0.3, z: b.z, life: CLOCK.h, s0: 1.8, c, a0: 0.8 * blink, a1: 0.8 }) }
  for (let i = JET.length - 1; i >= 0; i--) { const j = JET[i]; j.t += dt; j.x += j.dx * 60 * dt; j.z += j.dz * 60 * dt; j.m.position.set(j.x, 6.5, j.z); if (j.t > 2) { S.remove(j.m); JET.splice(i, 1) } }
  for (let i = DROPS.length - 1; i >= 0; i--) { const d = DROPS[i];
    if (!d.landed) { d.y += d.v * dt; FX.lines.add({ A: [d.x, d.y + 6, d.z], B: [d.x, d.y + 1, d.z], life: CLOCK.h, w: 0.4, c: [0.6, 0.75, 1] }); ring(d.x, d.z, 1.6, 1);
      if (d.y <= 0) { d.y = 0; d.landed = true; explosion(d.x, d.z, 0.5, { loud: false, debris: false }); snd('crumble', { vol: 0.7 }); shake(0.3); blast(d.x, d.z, 1.6, 300); BEAC.splice(BEAC.indexOf(d.b), 1) } d.m.position.set(d.x, d.y, d.z) }
    else { FX.glow.add({ x: d.x, y: 0.3, z: d.z, life: CLOCK.h, s0: 3, c: [0.35, 0.7, 1], a0: 0.4, a1: 0.4 });
      if (Math.hypot(P.x - d.x, P.z - d.z) < 1.9 && !P.dead) { P.spare = P.maxSpare; P.frags = Math.max(P.frags, 4); P.hp = Math.min(P.max, P.hp + 40); if (P.side) { P.side = false; P.mag = 30 } snd('rack', { vol: 0.8 }); snd('ping', { vol: 0.7 }); banner('Resupplied', ''); S.remove(d.m); DROPS.splice(i, 1) } } }
}

// ---------- extraction ----------
function startExtract() { G.phase = 'extract'; G.lz = { x: 0, z: -24 }; G.hold = 30; banner('Extraction Called', 'Hold The Landing Zone'); music('fight'); $('boss').classList.remove('on'); for (const [t, n] of [['walker', 18], ['runner', 8], ['trooper', 5], ['stalker', 3]]) queue(t, n); hud() }
let SHIP = null;
function stepExtract(dt) {
  const lz = G.lz, inside = Math.hypot(P.x - lz.x, P.z - lz.z) < 5;
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + CLOCK.t * 0.3; FX.glow.add({ x: lz.x + Math.sin(a) * 5, y: 0.15, z: lz.z + Math.cos(a) * 5, life: CLOCK.h, s0: 0.5, c: [0.35, 0.95, 1], a0: 0.6, a1: 0.6 }) }
  if (G.hold > 0) { if (inside) G.hold -= dt; if (G.hold <= 0) { G.hold = 0; banner('Dropship Inbound', 'Get In'); snd('ship', { vol: 0.9 }); if (CRAFT.ship) { SHIP = CRAFT.ship; SHIP.visible = true; S.add(SHIP); SHIP.position.set(lz.x, 30, lz.z - 20) } G.shipT = 0 } }
  else { G.shipT += dt; if (SHIP) { const k = Math.min(1, G.shipT / 4); SHIP.position.set(lz.x, 30 - 27 * (1 - (1 - k) ** 2), lz.z - 20 * (1 - k)) }
    if (G.shipT > 4 && inside) win() }
}

// ---------- states ----------
function banner(t, s) { $('msgT').textContent = t; $('msgS').textContent = s; const m = $('msg'); m.classList.remove('on'); void m.offsetWidth; m.classList.add('on') }
export function start(m = G.m) {
  G.m = m && m.id ? m : MBY.last; m = G.m; G.ms = { dropT: m.drop, hold: 0, got: 0, inside: false, bk: 0 }; G.endless = m.type !== 'waves' && m.type !== 'horde';
  unlock(); clearEnemies(); clearPickups(); clearFX(); clearLater(); clearCrates(); resetBarrels(); BEAC.length = 0; DROPS.length = 0; if (SHIP) { S.remove(SHIP); SHIP = null }
  resetPlayer(0, 4); G.state = 'play'; G.t0 = CLOCK.t; G.strat = { air: 4, sup: 10 }; G.boss = null; G.lz = null;
  for (const id of ['title', 'end', 'mis']) $(id).classList.remove('on'); $('hud').classList.add('on'); document.body.classList.add('play'); $('boss').classList.remove('on');
  music('fight');
  if (m.type === 'horde') startHorde();
  else if (G.endless) { G.wave = 0; G.phase = 'wave'; G.queue = []; refill(); G.podT = 2; if (m.type === 'crates') placeCrates(m.crates); banner(m.name, m.type === 'hold' ? 'Get To The Circle' : m.type === 'crates' ? 'Find The Crates' : m.type === 'kills' ? 'Kill ' + m.kills : 'Survive ' + mmss(m.time)); hud() }
  else startWave(0);
  P.inv = 1.2; // you start on the street, rifle up (0.16.0: the drop pod is gone)
}
function lose() { missionEnd(false) }
function win() { if (SHIP) SHIP.position.y += 0.1; snd('ship', { vol: 0.8 }); missionEnd(true) }
function missionEnd(ok, why) { if (G.state !== 'play') return; G.state = 'end'; music(null); clearCrates();
  const m = G.m, r = { won: ok, secs: CLOCK.t - G.t0, kills: P.kills, taken: P.taken, blast: G.ms ? G.ms.bk : 0 }, sc = G.showcase ? { n: 0, pass: m.stars.map(() => false), newBest: false } : score(m, r); G.last = sc;
  endScreen(ok ? (m.id === 'last' ? 'Extracted' : 'Mission Complete') : (why || 'Mission Failed'), m.name, sc) }
function endScreen(k, t, sc) {
  const secs = CLOCK.t - G.t0; $('eK').textContent = k; $('eT').textContent = t;
  if (sc) { $('eStar').innerHTML = `<div class="stars">${starRow(sc.n)}</div>${sc.newBest ? '<div class="nb">New Best</div>' : ''}<ul>${G.m.stars.map(([s], i) => `<li class="${sc.pass[i] ? 'ok' : ''}">${s}</li>`).join('')}</ul>`;
    const nx = MISSIONS[MISSIONS.indexOf(G.m) + 1]; $('bNext').style.display = nx && unlocked(nx) ? '' : 'none'; $('bNext').textContent = nx ? 'Next: ' + nx.name : '' }
  $('eS').innerHTML = `<span><b>${P.kills}</b>Kills</span><span><b>${P.shots ? Math.round(P.hits / P.shots * 100) : 0}%</b>Accuracy</span><span><b>${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}</b>Time</span><span><b>${Math.round(P.taken)}</b>Damage Taken</span>`;
  $('hud').classList.remove('on'); $('end').classList.add('on'); document.body.classList.remove('play');
  if (G.showcase) later(4, start);
}

// ---------- input: keyboard and mouse; floating twin sticks on touch ----------
const KEY = {};
addEventListener('keydown', e => { KEY[e.code] = true; unlock(); if (G.state !== 'play') return;
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); return G.paused ? (document.getElementById('pause').classList.contains('set') ? setPanel(false) : resume()) : pause() } if (G.paused) return;
  if (e.code === 'Space') { IN.dash = true; e.preventDefault() } if (e.code === 'KeyR') IN.reload = true; if ((e.code === 'KeyG' || e.code === 'KeyQ') && !e.repeat) fragNow() });
addEventListener('keyup', e => { KEY[e.code] = false });
let mouse = { x: 0, y: 0, down: false, on: false };
const cv = $('c');
cv.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true });
cv.addEventListener('mousedown', e => { unlock(); if (e.button === 0) mouse.down = true; if (e.button === 2 && G.state === 'play' && !G.paused) { if (mouse.on && IN.px !== undefined) { mouseAim(); const dx = IN.px - P.x, dz = IN.pz - P.z, l = Math.hypot(dx, dz) || 1, d = clamp(l, 3, 16); fragNow(P.x + dx / l * d, P.z + dz / l * d) } else fragNow() } });
addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false });
cv.addEventListener('contextmenu', e => e.preventDefault());
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.1), hit = new THREE.Vector3();
function mouseAim() {
  ndc.set(mouse.x / innerWidth * 2 - 1, -(mouse.y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam); if (!ray.ray.intersectPlane(plane, hit)) return;
  // a 1.2 m magnet: aiming near an enemy locks onto it
  let bx = hit.x, bz = hit.z, bd = 1.2; for (const e of EN) { if (!e.alive) continue; const d = Math.hypot(e.x - hit.x, e.z - hit.z); if (d < bd) { bd = d; bx = e.x; bz = e.z } }
  IN.ax = bx - P.x; IN.az = bz - P.z; IN_AIMDIST.v = Math.hypot(IN.ax, IN.az); IN.px = hit.x; IN.pz = hit.z;
}
// where a held grenade will go: the cursor on desktop, the drag from the Frag button on touch, else the auto-aim distance
function nadeAim() {
  if (FD.on && FD.drag) { const l = Math.hypot(FD.dx, FD.dy), d = 3 + Math.min(1, l / 120) * 13; return [clamp(P.x + FD.dx / l * d, -38, 38), clamp(P.z + FD.dy / l * d, -38, 38)] }
  if (!TOUCH && mouse.on && IN.px !== undefined) { const dx = IN.px - P.x, dz = IN.pz - P.z, l = Math.hypot(dx, dz) || 1, d = clamp(l, 3, 16); return [P.x + dx / l * d, P.z + dz / l * d] }
  return nadeTarget(IN_AIMDIST.v);
}
const ST = { L: null, R: null };
function stickEl(id) { return $(id) }
function touchStart(e) { unlock(); if (G.state !== 'play' || G.paused) return;
  for (const t of e.changedTouches) { if (t.target.closest && t.target.closest('.tb,.sb')) continue; const side = t.clientX < innerWidth / 2 ? 'L' : 'R'; if (ST[side]) continue;
    ST[side] = { id: t.identifier, x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY }; const k = stickEl('k' + side); k.style.transform = `translate(${t.clientX}px,${t.clientY}px)`; k.classList.add('on') } e.preventDefault() }
function touchMove(e) { if (G.paused) return; for (const t of e.changedTouches) for (const s of ['L', 'R']) { const st = ST[s]; if (st && st.id === t.identifier) { st.x = t.clientX; st.y = t.clientY;
  const dx = st.x - st.x0, dy = st.y - st.y0, l = Math.hypot(dx, dy), R0 = 58; if (l > R0 * 1.6) { st.x0 += dx / l * (l - R0 * 1.6); st.y0 += dy / l * (l - R0 * 1.6); stickEl('k' + s).style.transform = `translate(${st.x0}px,${st.y0}px)` }
  stickEl('k' + s).querySelector('i').style.transform = `translate(${clamp(dx, -R0, R0)}px,${clamp(dy, -R0, R0)}px)` } } e.preventDefault() }
function touchEnd(e) { for (const t of e.changedTouches) for (const s of ['L', 'R']) if (ST[s] && ST[s].id === t.identifier) { ST[s] = null; const k = stickEl('k' + s); k.classList.remove('on'); k.style.transform = ''; k.querySelector('i').style.transform = '' } }
addEventListener('touchstart', touchStart, { passive: false }); addEventListener('touchmove', touchMove, { passive: false }); addEventListener('touchend', touchEnd); addEventListener('touchcancel', touchEnd);
const btn = (id, f) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); unlock(); f() }) };
// UI clicks (0.17.0): every menu and pause button answers with a recorded click
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.classList.contains('tb')) { unlock(); snd('click', { vol: 0.5, gap: 0.05 }) } }, true);
btn('bDash', () => IN.dash = true);
// Frag on touch: press to pull the pin, drag out from the button to aim (direction and distance), let go to throw; a tap throws at the auto-aim target
const FD = { on: false, id: 0, x0: 0, y0: 0, dx: 0, dy: 0, drag: false };
// 0.34.0: a tap throws at the auto target (the biggest bunch of zombies in range); no drag aiming
$('bFrag').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); unlock(); if (G.state !== 'play' || G.paused) return; fragNow() });
addEventListener('pointermove', e => { if (!FD.on || e.pointerId !== FD.id) return; FD.dx = e.clientX - FD.x0; FD.dy = e.clientY - FD.y0; FD.drag = Math.hypot(FD.dx, FD.dy) > 14 });
const fragUp = e => { if (!FD.on || e.pointerId !== FD.id) return; if (NADE.hold && G.state === 'play') throwNade(...nadeAim()); FD.on = false; FD.drag = false; $('bFrag').classList.remove('aim'); $('bFrag').lastChild.textContent = 'Frag' };
addEventListener('pointerup', fragUp); addEventListener('pointercancel', fragUp); btn('bRel', () => IN.reload = true);
// screen-space stick -> world direction (the camera looks north, screen up is -z)
const stickVec = st => { if (!st) return [0, 0, 0]; const dx = st.x - st.x0, dy = st.y - st.y0, l = Math.hypot(dx, dy) / 58; if (l < 0.18) return [0, 0, 0]; const k = Math.min(1, (l - 0.18) / 0.82) / (Math.hypot(dx, dy) || 1); return [dx * k, dy * k, Math.min(1, l)] };
// right stick (touch or controller) -> aim, with auto-aim; at rest the aim drifts toward the way you move
function stickAim(ax, az, al) {
  if (al > 0.05) { // auto-aim: the nearest enemy inside a 24 degree cone (input projected onto the target) wins
    const a0 = Math.atan2(ax, az); let best = null, bs = 1e9; for (const e of EN) { if (!e.alive) continue; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if (d > 24) continue; const da = Math.abs(angDiff(a0, Math.atan2(dx, dz))); if (da > 0.42) continue; const s = da * 8 + d * 0.15; if (s < bs) { bs = s; best = e } }
    let tx = ax, tz = az; if (best) { tx = best.x - P.x; tz = best.z - P.z; IN_AIMDIST.v = Math.hypot(tx, tz) } else IN_AIMDIST.v = 11;
    const cur = Math.atan2(IN.ax, IN.az), want = Math.atan2(tx, tz), turn = clamp(angDiff(cur, want), -14 / 60 * CLOCK.k, 14 / 60 * CLOCK.k) + (best ? 0 : angDiff(cur, want) * 0.7); const na = cur + (best ? turn : angDiff(cur, want)); IN.ax = Math.sin(na); IN.az = Math.cos(na) }
  else if (Math.hypot(IN.mx, IN.mz) > 0.3) { const q = 1 - Math.pow(0.8, CLOCK.k); IN.ax += (IN.mx - IN.ax) * q; IN.az += (IN.mz - IN.az) * q }
}
function readInput() {
  if (G.testIn) return; // tests drive IN directly
  if (G.bot) return botInput();
  if (padOn && padGp) { // controller (0.35.0): twin sticks like touch; the pad wins while it was the last thing used
    const gp = padGp, st = i => { const x = gp.axes[i] || 0, y = gp.axes[i + 1] || 0, l = Math.hypot(x, y); if (l < 0.16) return [0, 0]; const k = Math.min(1, (l - 0.16) / 0.8) / l; return [x * k, y * k] }; /* round dead zone: aim no longer sticks to up, down, left and right */
    let [mx, mz] = st(0); const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml }
    if (!mx && !mz) { mx = (KEY.KeyD || KEY.ArrowRight ? 1 : 0) - (KEY.KeyA || KEY.ArrowLeft ? 1 : 0); mz = (KEY.KeyS || KEY.ArrowDown ? 1 : 0) - (KEY.KeyW || KEY.ArrowUp ? 1 : 0) }
    IN.mx = mx; IN.mz = mz;
    const [ax, az] = st(2), al = Math.min(1, Math.hypot(ax, az)), rt = gp.buttons[7] ? gp.buttons[7].value || (gp.buttons[7].pressed ? 1 : 0) : 0;
    IN.fire = rt > 0.25; stickAim(ax, az, al); return }
  if (TOUCH) { const [mx, mz] = stickVec(ST.L); IN.mx = mx; IN.mz = mz;
    const [ax, az, al] = stickVec(ST.R); IN.fire = al > 0.4; stickAim(ax, az, al) }
  else { IN.mx = (KEY.KeyD || KEY.ArrowRight ? 1 : 0) - (KEY.KeyA || KEY.ArrowLeft ? 1 : 0); IN.mz = (KEY.KeyS || KEY.ArrowDown ? 1 : 0) - (KEY.KeyW || KEY.ArrowUp ? 1 : 0); if (mouse.on) mouseAim(); IN.fire = mouse.down }
}
// the bot: plays the Showcase and the automated playtests (kites, picks the nearest seen threat, frags clusters, calls stratagems)
function botInput() {
  let tgt = null, td = 1e9, threat = 0; for (const e of EN) { if (!e.alive) continue; _p.set(e.x, 1, e.z).project(cam); if (Math.abs(_p.x) > 1.05 || Math.abs(_p.y) > 1.05) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < td) { td = d; tgt = e } if (d < 6) threat++ }
  let mx = 0, mz = 0; for (const e of EN) { if (!e.alive) continue; const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz); if (d < 9) { mx += dx / d / d; mz += dz / d / d } }
  mx += -P.x * 0.004; mz += -P.z * 0.004; // drift back toward the crossroads
  if (G.lz && G.hold > 0 || G.shipT > 0) { mx = (G.lz.x - P.x) * 0.2; mz = (G.lz.z - P.z) * 0.2 }
  const pk = PICKUPS_NEAR(); if (pk && threat < 3) { mx += (pk.x - P.x) * 0.1; mz += (pk.z - P.z) * 0.1 }
  const ml = Math.hypot(mx, mz); IN.mx = ml > 0.02 ? mx / ml : 0; IN.mz = ml > 0.02 ? mz / ml : 0;
  if (tgt) { _p.set(tgt.x, 1, tgt.z).project(cam); const on = Math.abs(_p.x) < 0.95 && Math.abs(_p.y) < 0.95; IN.ax = tgt.x - P.x; IN.az = tgt.z - P.z; IN_AIMDIST.v = td; IN.fire = on } else IN.fire = false;
  if (threat >= 4 && P.frags > 0 && Math.random() < 0.02) IN.frag = true;
  if (threat >= 3 && P.dashN > 0 && Math.random() < 0.03) IN.dash = true;
}
import { PICK } from './actors.js';
const PICKUPS_NEAR = () => { let b = null, bd = 12; for (const p of PICK) { const d = Math.hypot(p.x - P.x, p.z - P.z); if (d < bd) { bd = d; b = p } } return b };

// ---------- HUD: dossier plates, minimal text ----------
let hudN = 0;
function hud() {
  $('hpI').style.width = (P.hp / P.max * 100) + '%'; $('hpw').classList.toggle('low', P.hp < 35);
  const hv = heavyHud(); if (hv) { $('aN').textContent = hv[0]; $('aL').textContent = hv[1] } else { $('aN').textContent = P.side ? '∞' : P.reload > 0 ? '—' : P.mag; $('aL').textContent = P.side ? 'Sidearm' : P.reload > 0 ? 'Reloading' : 'Rifle'; }
  $('gN').textContent = P.frags; $('bFragN').textContent = P.frags; $('bFrag').classList.toggle('off', P.frags <= 0);
  $('dsh').innerHTML = `<i class="${P.dashN > 0 ? '' : 'x'}"></i><i class="${P.dashN > 1 ? '' : 'x'}"></i>`; $('bDashN').innerHTML = $('dsh').innerHTML;
  const ms = G.ms || {}, m = G.m || MBY.last, left = s => mmss(s);
  const obj = m.type === 'horde' ? (G.phase === 'prep' ? 'Horde In ' + Math.ceil(G.prep) + ' · Get Ready' : 'Horde · ' + (G.hq + hAlive()) + ' Left') : m.type === 'hold' ? 'Hold The Circle · ' + Math.ceil(m.hold - ms.hold) + (ms.inside ? '' : ' · Get Inside') : m.type === 'crates' ? 'Crates ' + ms.got + ' Of ' + m.crates + ' · ' + left(m.limit - (CLOCK.t - G.t0)) : m.type === 'kills' ? 'Kills ' + P.kills + ' Of ' + m.kills : m.type === 'timer' ? 'Survive · ' + left(m.time - (CLOCK.t - G.t0)) : G.phase === 'boss' ? 'Kill The Marauder' : G.phase === 'extract' ? (G.hold > 0 ? 'Hold The LZ · ' + Math.ceil(G.hold) : 'Get To The Dropship') : G.phase === 'relax' ? 'Next Wave · ' + Math.ceil(G.relax) : 'Wave ' + (G.wave + 1) + ' Of ' + m.waves;
  $('obj').textContent = obj; $('kN').textContent = P.kills;
  if (G.boss) $('bossI').style.width = (Math.max(0, G.boss.hp) / G.boss.max * 100) + '%';
}
// off-screen arrows (0.34.0, Jacob: "need arrows on the screen to show where they are and enemies off screen"): amber for
// supply crates, the hold circle and heavy weapons on the ground, cyan for the landing zone, green for the Marauder, ranged
// aliens and where the horde comes from, and red for zombies off screen: one arrow per direction (16 slices round the
// screen) for the nearest zombie that way within 34 m, smaller and fainter the further off it is
const ARW = []; for (let i = 0; i < 26; i++) { const a = document.createElement('i'); a.className = 'arrow'; $('arrows').appendChild(a); ARW.push(a) }
const _p = new THREE.Vector3(), SLICE = new Array(16);
function arrows() {
  let n = 0; const list = [];
  for (const c of CRATES) list.push({ x: c.x, z: c.z, k: 'obj' });
  if (G.state === 'play' && G.m && G.m.type === 'hold' && G.m.zone) list.push({ x: G.m.zone.x, z: G.m.zone.z, k: 'obj' });
  if (G.lz) list.push({ x: G.lz.x, z: G.lz.z, k: 'lz' });
  if (G.phase === 'prep' && G.hm) list.push({ x: G.hm[0], z: G.hm[1], k: 'boss' });
  for (const p of PICK) if (p.kind === 'gun') list.push({ x: p.x, z: p.z, k: 'obj' });
  for (const e of EN) if (e.alive && (e.type === 'trooper' || e.type === 'boss' || e.type === 'drone')) list.push({ x: e.x, z: e.z, k: 'boss' });
  const show = (x0, z0, k, sc) => { if (n >= ARW.length) return; _p.set(x0, 1, z0).project(cam); if (Math.abs(_p.x) < 0.95 && Math.abs(_p.y) < 0.92 && _p.z < 1) return;
    const a = ARW[n++], ang = Math.atan2(_p.y, _p.x), ex = 1 - 34 / innerWidth, ey = 1 - 70 / innerHeight, kk = Math.min(ex / Math.abs(_p.x || 1e-6), ey / Math.abs(_p.y || 1e-6), 1), x = _p.x * kk, y = _p.y * kk; // along the line to it, to an inset edge
    a.style.display = 'block'; a.className = 'arrow ' + k; a.style.opacity = k === 'zed' ? (0.35 + sc * 0.6).toFixed(2) : '';
    a.style.transform = `translate(${(x + 1) / 2 * innerWidth}px,${(1 - y) / 2 * innerHeight}px) rotate(${-ang + Math.PI / 2}rad) scale(${k === 'zed' ? (0.55 + sc * 0.35).toFixed(2) : 1})` };
  for (const o of list) show(o.x, o.z, o.k, 1);
  if (G.state === 'play') { SLICE.fill(null);
    for (const e of EN) { if (!e.alive || e.type === 'boss' || e.type === 'trooper' || e.type === 'drone') continue; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if (d > 34 || d < 7) continue;
      const k = ((Math.round(Math.atan2(dx, dz) / (Math.PI / 8)) % 16) + 16) % 16; if (!SLICE[k] || SLICE[k].d > d) SLICE[k] = { e, d } }
    for (const sl of SLICE) if (sl) show(sl.e.x, sl.e.z, 'zed', clamp(1 - (sl.d - 7) / 27, 0, 1)) }
  for (; n < ARW.length; n++) ARW[n].style.display = 'none';
}
// dossier portrait: rendered from the hero model once, like Dead Man's Hand's wanted posters
function portrait() {
  const c = P.c, cvs = document.createElement('canvas'); cvs.width = cvs.height = 160;
  const r2 = new THREE.WebGLRenderer({ canvas: cvs, alpha: true, antialias: true }); r2.toneMapping = THREE.AgXToneMapping; r2.outputColorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0x9ab4d8, 0x30241a, 1.6)); const k = new THREE.DirectionalLight(0xffc080, 3); k.position.set(1, 2, 2); sc.add(k);
  const c2 = rig(TPL.hero); playClip(c2, 'R Idle Aiming'); c2.mx.update(0.6); const m = c2.root; m.rotation.set(0, 0.35, 0); sc.add(m);
  const pc = new THREE.PerspectiveCamera(22, 1, 0.1, 20); pc.position.set(0.35, 1.62, 1.55); pc.lookAt(0, 1.5, 0); r2.render(sc, pc);
  $('por').style.backgroundImage = `url(${cvs.toDataURL()})`; r2.dispose(); sc.remove(m);
}


// ---------- pause (0.16.0): Esc / P, the on-screen button, the controller's Menu button; auto when the page goes to the background ----------
export function pause() {
  if (G.state !== 'play' || G.paused || G.bot) return; G.paused = true; pauseAudio(true);
  mouse.down = false; IN.fire = false; for (const s of ['L', 'R']) if (ST[s]) { ST[s] = null; const k = stickEl('k' + s); k.classList.remove('on'); k.style.transform = ''; k.querySelector('i').style.transform = '' }
  cancelNade(); FD.on = false; $('bFrag').classList.remove('aim'); setPanel(false); $('pause').classList.add('on'); document.documentElement.classList.add('paused'); padFocus(0);
}
export function resume() { if (!G.paused) return; G.paused = false; $('pause').classList.remove('on', 'set'); document.documentElement.classList.remove('paused'); pauseAudio(false); last = performance.now(); unlock() }
function setPanel(on) { $('pause').classList.toggle('set', on); padFocus(0) }
function quitToTitle() { ambience(false); G.paused = false; document.documentElement.classList.remove('paused'); $('pause').classList.remove('on', 'set'); pauseAudio(false); G.state = 'title'; clearEnemies(); clearPickups(); clearCrates(); clearLater(); $('hud').classList.remove('on'); document.body.classList.remove('play'); $('end').classList.remove('on'); $('title').classList.add('on'); music(null) }
$('bPause').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pause() });
$('pResume').onclick = resume; $('pRestart').onclick = () => { G.paused = false; document.documentElement.classList.remove('paused'); $('pause').classList.remove('on', 'set'); pauseAudio(false); start() };
$('pSet').onclick = () => setPanel(true); $('pBack').onclick = () => setPanel(false); $('pQuit').onclick = quitToTitle;
// 0.33.2: hiding the page silences everything in any state (title, end screen, pause menu), not only a running mission
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sleepAudio(true) } else sleepAudio(false) });
addEventListener('blur', () => pause()); addEventListener('pagehide', () => { pause(); sleepAudio(true) }); addEventListener('pageshow', () => { if (!document.hidden) sleepAudio(false) });
// settings: motion, sound level, music; saved on the device
const SET = { sfx: 1, mus: true }; try { Object.assign(SET, JSON.parse(localStorage.getItem('mi_set') || '{}')) } catch (e) {}
function applySet() { setSfxVol(SET.sfx); setMusicOn(SET.mus); $('pSfx').textContent = 'Sound: ' + (SET.sfx ? Math.round(SET.sfx * 100) + '%' : 'Off'); $('pMus').textContent = 'Music: ' + (SET.mus ? 'On' : 'Off');
  $('pMotion').textContent = $('bMotion').textContent; try { localStorage.setItem('mi_set', JSON.stringify(SET)) } catch (e) {} }
$('pSfx').onclick = () => { SET.sfx = SET.sfx >= 1 ? 0.5 : SET.sfx > 0 ? 0 : 1; applySet() }; $('pMus').onclick = () => { SET.mus = !SET.mus; applySet() };
$('pMotion').onclick = () => { $('bMotion').click(); applySet() };
// controller (0.35.0): Start pauses and resumes (also from Settings), Start on the title opens the missions. In a mission the pad
// plays twin-stick: left stick moves, right stick aims (same auto-aim as the touch stick), RT fires, A or LT rolls, X reloads,
// RB or LB throws a frag (auto aim). Every menu (title, missions, results, pause, settings, What's New, benchmark) is driven by
// the studio pad kit (jss-pad.js): D-pad or left stick moves the frame, A presses, B backs out.
let padPrev = [], padOn = false, padGp = null, padGrace = 0;
function padFocus() { if (window.JSSPAD) JSSPAD.refresh() } // the kit picks the first button of the new panel
const benchUp = () => $('bench').classList.contains('on');
function pollPad() {
  const J = window.JSSPAD, gp = J && !G.showcase ? J.pad() : null;
  const on = !!gp && (J.active || gp.buttons.some(b => b.pressed) || gp.axes.some(v => Math.abs(v) > 0.5)) && !G.bot; // a press counts even before the kit sees it
  padGp = gp;
  if (on !== padOn) { padOn = on; document.documentElement.classList.toggle('pad', on); if (!on) { IN.fire = false; IN.mx = IN.mz = 0 } }
  if (!gp) { padPrev = []; return }
  const pr = i => !!(gp.buttons[i] && gp.buttons[i].pressed), edge = i => pr(i) && !padPrev[i];
  if (on && edge(9)) {
    if (G.state === 'play' && !benchUp()) { if (G.paused) resume(); else { pause(); padGrace = performance.now() + 250 } }
    else if (G.state === 'title' && $('title').classList.contains('on') && !$('changes').classList.contains('on') && $('bPlay').style.display !== 'none') $('bPlay').click();
  } else if (on && G.state === 'play' && !G.paused && !benchUp()) {
    if (edge(0) || edge(6)) IN.dash = true; if (edge(2)) IN.reload = true; if ((edge(5) || edge(4)) && !NADE.hold) fragNow();
  }
  padPrev = gp.buttons.map(b => b.pressed);
}
window.JSS_PAD = {
  playing: () => G.showcase || G.bot || (G.state === 'play' && !G.paused && !benchUp()) || performance.now() < padGrace,
  start: () => {}, // Start is handled in pollPad above
  back: () => {
    if ($('changes').classList.contains('on')) { $('changes').classList.remove('on'); return true }
    if (G.paused) { $('pause').classList.contains('set') ? setPanel(false) : resume(); return true }
    if (benchUp()) { $('bBack').click(); return true }
    if ($('end').classList.contains('on')) { $('bMenu').click(); return true }
    return false;
  }
};

// ---------- the frame ----------
let last = performance.now(), perfT = 0, perfN = 0;
function tick(rdt, doDraw = true) {
  CLOCK.f = (CLOCK.f || 0) + 1; CLOCK.k = Math.min(1, rdt * 60); CLOCK.h = Math.min(0.034, rdt * 2.5);
  let dt = Math.min(0.05, rdt); if (CAM.stop > 0) { CAM.stop -= dt; dt *= 0.08 } const sdt = dt * timeScale();
  CLOCK.t += sdt; stepLater(); beginFX();
  if (G.state === 'play') {
    readInput();
    stepPlayer(sdt, IN); if (NADE.hold && !P.dead && doDraw) previewNade(...nadeAim()); // once per rendered frame
    if ((CLOCK.f & 7) === 0) flow(P.x, P.z);
    stepEnemies(dt, sdt); stepDirector(sdt); if (G.state === 'play') stepMission(sdt); stepStrats(sdt); stepPickups(sdt);
    if (P.c.mx) { P.c.mx.update(sdt); aimTwist(); if (P.dead) groundBody(P.c, sdt) }  // 0.19.0: Brannigan's death lands on the street
    if (++hudN % 4 === 0) hud(); arrows();
  } else if (P.c && P.c.mx) P.c.mx.update(sdt);
  drawHorde(sdt);
  stepProps(sdt); stepWorld(sdt, P.x, P.z); stepFX(sdt); if (G.state === 'play') stepAmbience(sdt, W.fires, [-25, -25]);
  FX.blobs.begin(); FX.blobs.put(P.x, P.z, 1.3); for (const e of EN) if (e.alive || e.dead < 3) FX.blobs.put(e.x, e.z, e.type === 'boss' ? 3.4 : e.fly ? 0.9 : 1.2); FX.blobs.end();
  stepCam(rdt, P.x, P.z, G.state === 'play' ? P.ax : 0, G.state === 'play' ? P.az : -0.3);
  aimTorch(P.x, P.z, P.ax, P.az, P.hp > 0);
  if (doDraw) draw();
}
// gameplay runs in steps of at most 1/30 s, so a slow frame never changes how the game plays; one render per frame
function frame(now) { requestAnimationFrame(frame); pollPad(); if (G.manual) return;
  /* 0.36.1 speed pass: no frame cap; the game runs at the screen's refresh rate (0.36.0 held desktop at 60) */
  const raw = (now - last) / 1000; last = now; if (G.paused) return;
  const n = Math.min(4, Math.max(1, Math.ceil(raw / (1 / 30) - 0.01))), st = Math.min(raw, 4 / 30) / n; for (let i = 0; i < n; i++) tick(st, i === n - 1);
  if (G.state === 'play' && !BENCH.on) { stepCap(raw); if (G.phase === 'horde') stepHCap(raw) }
  if (G.state === 'play') { perfT += raw; perfN++; if (perfT > 3) { if (perfT / perfN > 1 / 45) lowerRes(); perfT = perfN = 0 } } }

// ---------- boot ----------
(async () => {
  W.R = R; LOAD.onProg = k => $('ld').textContent = 'Loading ' + Math.round(k * 100) + '%';
  initFX(); lights();
  await Promise.all([buildLevel(), loadCast(), loadSfx(), loadHorde()]);
  console.log('unified materials', unifyWorld(S));
  bakeLamps(); bakeLamps([0, 0]); // 0.30.0: street light map, once every box is placed; 0.33.1: the second (local, same result) warms the path a falling lamp takes
  makePlayer(); W.P = P; W.EN = EN; P.x = 0; P.z = 4; P.c.root.position.set(0, 0, 4); P.c.root.rotation.y = Math.PI;
  try { portrait() } catch (e) { console.warn('portrait', e) }
  // warm the shaders on the loading screen so the first fight doesn't stutter
  warmPools(TOUCH ? { worker: 9, officer: 9, cop: 8, runner: 12, boss: 1 } : { worker: 11, officer: 11, cop: 9, runner: 12, boss: 1 }); // 0.27.1: touch pools cover its 24 cap plus falling bodies (17 walkers and 7 runners ran dry mid-fight)
  dropGun(0, -60); // 0.27.1: compile the pickup ring and beam shaders here, not on the first drop // 0.26.0: desktop pools cover its 40 cap // 0.25.0: zombies only, the alien slots go to them
  explosion(0, -60, 0.1, { loud: false });
  const craft = [CRAFT.jet, CRAFT.ship].filter(Boolean); for (const c of craft) { if (!c.parent) { c.userData.warm = 1; c.position.set(0, -40, -60); S.add(c) } } // 0.27.1: the strike jet and the drop ship compile here too
  R.compile(S, cam);
  // 0.33.1: compile() skips the shadow pass, so the shadow shaders of the zombies and props compiled mid-fight the first time they
  // cast a shadow (a hitch). Render one real frame from high above with the moon's shadow stretched over the whole block and the warm pools
  { const m = W.moon, sc = m.shadow.camera, keep = [sc.left, sc.right, sc.top, sc.bottom, sc.far], cp = cam.position.clone(), cq = cam.quaternion.clone(), cf = cam.far;
    Object.assign(sc, { left: -90, right: 90, top: 90, bottom: -90, far: 400 }); sc.updateProjectionMatrix(); m.position.set(-14, 120, -20); m.target.position.set(0, -40, -30); m.target.updateMatrixWorld(); m.updateMatrixWorld();
    cam.position.set(0, 200, -30); cam.lookAt(0, 0, -30); cam.far = 600; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); draw();
    [sc.left, sc.right, sc.top, sc.bottom, sc.far] = keep; sc.updateProjectionMatrix(); cam.position.copy(cp); cam.quaternion.copy(cq); cam.far = cf; cam.updateProjectionMatrix() }
  // upload every texture now (a new enemy type showing up mid-fight used to upload its maps on that frame: a hitch)
  { const seen = new Set(); S.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) for (const k in m) { const v = m[k]; if (v && v.isTexture && !seen.has(v)) { seen.add(v); try { R.initTexture(v) } catch (e) {} } } }) }
  unwarm(); clearFX(); clearPickups(); for (const c of craft) if (c.userData.warm) { S.remove(c); delete c.userData.warm }
  flow(P.x, P.z); stepCam(1, P.x, P.z, 0, -0.3); draw();
  $('ld').textContent = 'Ready'; $('bPlay').style.display = 'inline-block'; G.state = 'title'; window.__ready = true; requestAnimationFrame(frame);
  if (G.showcase) start();
  if (/bench/.test(location.hash)) runBench();
  if (/horde/.test(location.hash)) runHorde();
})().catch(e => { console.error('boot', e); const l = $('ld'); l.textContent = 'Connection Hiccup · Tap To Retry'; l.style.pointerEvents = 'auto'; l.onclick = () => location.reload() });
// mission select (0.28.0): Deploy opens the list; locked missions show the stars they need
function showMissions() { const b = bestStars(), tot = totalStars(); $('mTot').textContent = tot + ' Of ' + MISSIONS.length * 3;
  $('mList').innerHTML = MISSIONS.map((m, i) => { const ok = unlocked(m); return `<button class="mc${ok ? '' : ' lock'}" data-i="${i}"${ok ? '' : ' disabled'}><b>${i + 1}. ${m.name}</b><span class="stars">${starRow(b[m.id] || 0)}</span><small>${ok ? m.brief : 'Locked · Earn ' + m.need + (m.need === 1 ? ' Star' : ' Stars')}</small></button>` }).join('');
  for (const id of ['title', 'end']) $(id).classList.remove('on'); $('mis').classList.add('on') }
$('mList').addEventListener('click', e => { const c = e.target.closest('.mc'); if (c && !c.disabled) start(MISSIONS[+c.dataset.i]) });
$('mBack').onclick = () => { $('mis').classList.remove('on'); $('title').classList.add('on') };
$('bPlay').onclick = showMissions; $('bAgain').onclick = () => start(G.m); $('bNext').onclick = () => start(MISSIONS[MISSIONS.indexOf(G.m) + 1]);
$('bMenu').onclick = () => { ambience(false); G.state = 'title'; clearEnemies(); clearPickups(); clearCrates(); $('end').classList.remove('on'); music(null); showMissions() };
$('bNew').onclick = () => $('changes').classList.toggle('on'); $('changes').innerHTML = '<h3>What\'s New</h3>' + CHANGES.map(c => `<h4>${c[0]}</h4><ul>${c.slice(1).map(x => `<li>${x}</li>`).join('')}</ul>`).join('') + '<button class="btn g" id="cClose">Close</button>';
$('changes').addEventListener('click', e => { if (e.target.id === 'cClose') $('changes').classList.remove('on') });
$('bMotion').onclick = () => { CAM.motion = CAM.motion > 0.5 ? 0.3 : 1; $('bMotion').textContent = CAM.motion > 0.5 ? 'Motion: Full' : 'Motion: Reduced'; try { localStorage.setItem('mi_motion', CAM.motion) } catch (e) {} };
try { const m = +localStorage.getItem('mi_motion'); if (m) { CAM.motion = m; $('bMotion').textContent = m > 0.5 ? 'Motion: Full' : 'Motion: Reduced' } } catch (e) {}
$('ver').textContent = 'v' + VERSION; applySet();

// ---------- test hook ----------
window.__mi = { G, P, EN, W, R, S, cam, CAM, THREE, CLOCK, IN, FX, start, pause, resume, NADE, pullPin, throwNade, spawn, blast, callStrat, explosion, startBoss, startExtract, startWave, tick: dt => tick(dt), draw, hud,
  bot(on) { G.bot = on }, manual(on) { G.manual = on }, setGun(w) { giveGun(w) }, hold: () => holdIK(P.c), LINEUP, TPL, AUDIO };

// ---------- benchmark: a fixed, auto-played heavy fight measured on the device itself (0.14.1) ----------
const BENCH = { on: false };
function runBench() {
  if (BENCH.on || G.state === 'load') return; BENCH.on = true;
  G.bot = true; $('bench').classList.remove('on'); start();
  const tag = $('benchTag'); tag.classList.add('on');
  const ft = [], pr0 = R.getPixelRatio(); let last = 0, t0 = performance.now(), peakC = 0, peakT = 0, ev = 0, done = false;
  const WARM = 4000, LEN = 45000;
  const step = now => {
    if (done) return; requestAnimationFrame(step);
    if (G.state === 'play') { P.hp = Math.max(P.hp, 60); P.lives = Math.max(P.lives, 2) }
    const el = now - t0;
    if (el > WARM) { if (last) ft.push(now - last); const i = R.info.render; peakC = Math.max(peakC, i.calls); peakT = Math.max(peakT, i.triangles) }
    last = now;
    const s = Math.max(0, Math.ceil((WARM + LEN - el) / 1000)); tag.textContent = el < WARM ? 'Benchmark · Warming Up' : 'Benchmark · ' + s + 's';
    // the heavy moments: a big mixed wave, an airstrike, then a car blast near the player
    if (ev === 0 && el > WARM + 8000) { ev++; const k = [['walker', 8], ['runner', 4], ['trooper', 3], ['drone', 2], ['stalker', 1]]; let n = 0; for (const [t, c] of k) for (let j = 0; j < c; j++, n++) { const a = n / 18 * 6.283; try { spawn(t, P.x + Math.cos(a) * 14, P.z + Math.sin(a) * 11) } catch (e) {} } }
    if (ev === 1 && el > WARM + 18000) { ev++; G.strat.air = 0; callStrat('air') }
    if (ev === 2 && el > WARM + 30000) { ev++; for (let j = 0; j < 3; j++) later(j * 0.25, () => { const x = P.x + rnd(-8, 8), z = P.z - 8 + rnd(-3, 3); explosion(x, z, 1.1); blast(x, z, 4.5, 200) }) }
    if (ev === 3 && el > WARM + 36000 && W.bldWalls) { ev++; let best = null, bd = 1e9; for (const p of W.bldWalls) { const d = Math.hypot(p.x - P.x, p.z - P.z); if (p.state < 2 && d < bd) { bd = d; best = p } } if (best) for (let j = 0; j < 2; j++) later(j * 0.3, () => { explosion(best.x + best.nx, best.z + best.nz, 1.1); blast(best.x + best.nx * 0.5, best.z + best.nz * 0.5, 4.5, 220) }) }
    if (el > WARM + LEN) { done = true; finish() }
  };
  requestAnimationFrame(step);
  function finish() {
    BENCH.on = false; G.bot = false; tag.classList.remove('on'); ambience(false);
    const f = ft.slice().sort((a, b) => a - b), n = f.length || 1, sum = f.reduce((a, b) => a + b, 0), avg = sum / n;
    const q = p => f[Math.min(n - 1, Math.floor(n * p))] || 0, low1 = f.slice(Math.floor(n * 0.99)), low1fps = low1.length ? 1000 / (low1.reduce((a, b) => a + b, 0) / low1.length) : 0;
    const over20 = f.filter(x => x > 20).length, hitch = f.filter(x => x > 33.4).length;
    const tier = PHONE ? 'Phone' : TOUCH ? 'Tablet' : 'Desktop';
    const verdict = q(0.95) <= 18 && hitch <= 3 ? 'Smooth 60' : q(0.95) <= 25 ? 'Mostly Smooth' : 'Needs Work';
    const rows = [['Verdict', verdict], ['Average', (1000 / avg).toFixed(0) + ' fps'], ['95% Of Frames Under', q(0.95).toFixed(1) + ' ms'], ['Slowest 1% Average', low1fps.toFixed(0) + ' fps'], ['Worst Frame', f[n - 1] ? f[n - 1].toFixed(0) + ' ms' : '–'],
      ['Frames Over 20 ms', (over20 / n * 100).toFixed(1) + '%'], ['Hitches Over 33 ms', String(hitch)], ['Peak Draw Calls', String(peakC)], ['Peak Triangles', (peakT / 1000).toFixed(0) + 'k'],
      ['Resolution Scale', pr0.toFixed(2) + (R.getPixelRatio() !== pr0 ? ' → ' + R.getPixelRatio().toFixed(2) : '')], ['Screen', innerWidth + '×' + innerHeight + ' @' + devicePixelRatio + 'x'], ['Tier', tier], ['Version', 'v' + VERSION]];
    $('bTab').innerHTML = rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
    $('bSub').textContent = n + ' frames over 45 s · ' + (navigator.userAgent.match(/iPad|iPhone|Android|Windows|Mac OS X|Linux/) || ['Unknown'])[0];
    BENCH.text = 'Major Invasion benchmark\n' + rows.map(r => r.join(': ')).join('\n') + '\n' + navigator.userAgent;
    window.__bench = { rows, frames: n, avg, p95: q(0.95), hitch };
    $('bench').classList.add('on');
  }
}
$('bBench').onclick = runBench;

// ---------- horde test (0.24.0): how many zombies this device holds at 60 fps ----------
// Steps the alive count up (12, 20, 30, 40, 50), topping the horde back up as the bot kills them, and times every frame at each step.
const HORDE = TOUCH ? [60, 100, 140, 180, 220] : [160, 240, 320, 400, 460], H_WARM = 3000, H_LEN = 9000;  // 0.29.0: the instanced horde (was 12 to 50 full rigs)
function runHorde() {
  if (BENCH.on || G.state === 'load') return; BENCH.on = true;
  G.bot = true; $('bench').classList.remove('on'); start();
  const tag = $('benchTag'); tag.classList.add('on');
  const res = [];
  let si = 0, t0 = performance.now(), last = 0, ft = [], calls = 0, tris = 0, live = 0, done = false;
  const step = now => {
    if (done) return; requestAnimationFrame(step);
    if (G.state === 'play') { P.hp = Math.max(P.hp, 60); P.lives = Math.max(P.lives, 2) }
    G.queue.length = 0; G.phase = 'wave';   // the director stays out of it: the test owns the horde
    const N = HORDE[si], el = now - t0;
    for (let k = 0; k < 14 && alive() < N; k++) { const a = Math.random() * 6.283, r = 11 + Math.random() * 6; try { spawn('horde', P.x + Math.cos(a) * r, P.z + Math.sin(a) * r) } catch (e) {} }
    if (el > H_WARM) { if (last) ft.push(now - last); const i = R.info.render; calls = Math.max(calls, i.calls); tris = Math.max(tris, i.triangles); live += alive() }
    last = now;
    tag.textContent = 'Horde Test · ' + N + ' Zombies · ' + Math.max(0, Math.ceil((H_WARM + H_LEN - el) / 1000)) + 's';
    if (el > H_WARM + H_LEN) {
      const f = ft.slice().sort((a, b) => a - b), n = f.length || 1, avg = f.reduce((a, b) => a + b, 0) / n, p95 = f[Math.min(n - 1, Math.floor(n * 0.95))] || 0;
      res.push({ n: N, alive: live / n, fps: 1000 / avg, p95, hitch: f.filter(x => x > 33.4).length, calls, tris });
      si++; ft = []; calls = 0; tris = 0; live = 0; last = 0; t0 = now;
      if (si >= HORDE.length || p95 > 40) { done = true; finish() }   // stop early once a step is far past smooth
    }
  };
  requestAnimationFrame(step);
  function finish() {
    BENCH.on = false; G.bot = false; tag.classList.remove('on'); ambience(false);
    const ok = res.filter(r => r.p95 <= 18 && r.hitch <= 2), best = ok.length ? ok[ok.length - 1].n : 0;
    const tier = PHONE ? 'Phone' : TOUCH ? 'Tablet' : 'Desktop';
    const rows = [['Smooth Up To', best ? best + ' Zombies' : 'Under ' + HORDE[0] + ' Zombies'], ['Horde Cap Now', HC_MIN + ' to ' + HC_MAX + ' adaptive, ' + HCAP + ' now (' + tier + ')'],
      ...res.map(r => [r.n + ' Zombies', r.fps.toFixed(0) + ' fps · 95% under ' + r.p95.toFixed(1) + ' ms · ' + r.hitch + ' hitches · ' + r.calls + ' calls · ' + (r.tris / 1000).toFixed(0) + 'k tris']),
      ['Screen', innerWidth + '×' + innerHeight + ' @' + devicePixelRatio + 'x'], ['Version', 'v' + VERSION]];
    $('bTab').innerHTML = rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
    $('bSub').textContent = 'Horde Test · ' + (navigator.userAgent.match(/iPad|iPhone|Android|Windows|Mac OS X|Linux/) || ['Unknown'])[0];
    $('bench').querySelector('h3').textContent = 'Horde Test Results';
    BENCH.text = 'Major Invasion horde test\n' + rows.map(r => r.join(': ')).join('\n') + '\n' + navigator.userAgent;
    window.__horde = { res, best };
    $('bench').classList.add('on');
  }
}
$('bHorde').onclick = runHorde;
$('bCopy').onclick = () => { try { navigator.clipboard.writeText(BENCH.text || ''); $('bCopy').textContent = 'Copied' } catch (e) {} };
$('bBack').onclick = () => { ambience(false); $('bench').classList.remove('on'); $('bench').querySelector('h3').textContent = 'Benchmark Results'; G.state = 'title'; clearEnemies(); clearPickups(); $('hud').classList.remove('on'); document.body.classList.remove('play'); $('end').classList.remove('on'); $('title').classList.add('on'); music(null); $('bCopy').textContent = 'Copy Results' };
window.__mi.bench = runBench; window.__mi.horde = runHorde;
