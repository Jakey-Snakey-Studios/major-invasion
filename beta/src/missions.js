// 0.28.0 Missions (Jacob, Dec 16, 2026: "Do the first 3": short missions with one clear goal each, star ratings that
// unlock the next missions, and the weapon-swap rhythm). Inspired by the structure of twin-stick mission games such as
// Zombiewood (short scenes, 1 to 3 stars, replay for a better score); everything here is our own: one night street, Brannigan.
// type: waves (clear N waves, optionally the Marauder and extraction), hold (stand in a circle for N seconds, the clock runs
// only while inside), crates (collect N supply crates before the limit), kills (kill N), timer (survive N seconds).
// drop: seconds between timed heavy weapon drops (the weapon-swap rhythm); gun: always drop this weapon.
// need: total stars needed to unlock. Star 1 is always finishing the mission.
const won = r => r.won;
export const MISSIONS = [
  { id: 'first', name: 'First Night', brief: 'Survive two waves at Hollis & 9th.', type: 'waves', waves: 2, need: 0, drop: 35,
    stars: [['Survive both waves', won], ['Take under 60 damage', r => r.won && r.taken < 60], ['Finish in under 3:00', r => r.won && r.secs < 180]] },
  // 0.29.0 (Jacob, Dec 18: Days Gone-style hordes): 45 seconds to get ready, then a horde of 160 to 640 pours down one street
  // and later flanks from a second. The size follows what this device can hold (the horde cap, src/game.js).
  // 0.34.0 (Jacob: "The 30 second delay before the horde is too long there's nothing to loot"): 10 seconds
  { id: 'horde', name: 'Horde Night', brief: 'A horde is coming down the street. You have 10 seconds to get ready: spot the fuel barrels and plan where to run. Then survive until the last one drops.', type: 'horde', prep: 10, need: 0, drop: 45,
    stars: [['Survive the horde', won], ['Take under 70 damage', r => r.won && r.taken < 70], ['Kill 40 with blasts', r => r.won && r.blast >= 40]] },
  { id: 'hold', name: 'Hold The Crossroads', brief: 'Stand in the circle at the crossroads for 60 seconds. The clock only runs while you are inside.', type: 'hold', hold: 60, zone: { x: 0, z: 0, r: 4.5 }, need: 1, drop: 30,
    stars: [['Hold for 60 seconds', won], ['Finish in under 1:45', r => r.won && r.secs < 105], ['Kill 60 zombies', r => r.won && r.kills >= 60]] },
  { id: 'supply', name: 'Supply Run', brief: 'Six supply crates are scattered around the block. Grab them all before three minutes run out.', type: 'crates', crates: 6, limit: 180, need: 3, drop: 35,
    stars: [['Grab all six crates', won], ['Finish in under 2:00', r => r.won && r.secs < 120], ['Take under 40 damage', r => r.won && r.taken < 40]] },
  { id: 'shotgun', name: 'Shotgun Wedding', brief: 'Kill 80 zombies. Every heavy weapon drop is an Auto Shotgun.', type: 'kills', kills: 80, need: 5, drop: 22, gun: 'shotgun',
    stars: [['Kill 80 zombies', won], ['Finish in under 2:30', r => r.won && r.secs < 150], ['Take under 50 damage', r => r.won && r.taken < 50]] },
  { id: 'mini', name: 'Minigun Mayhem', brief: 'Survive two minutes against an endless horde. A Minigun drops every 25 seconds.', type: 'timer', time: 120, need: 7, drop: 25, gun: 'mini', big: 1.3,
    stars: [['Survive two minutes', won], ['Kill 150 zombies', r => r.won && r.kills >= 150], ['Take under 60 damage', r => r.won && r.taken < 60]] },
  { id: 'last', name: 'Last Block', brief: 'The whole night: four waves, the Marauder, then hold the landing zone until the drop ship comes.', type: 'waves', waves: 4, boss: true, need: 9, drop: 40,
    stars: [['Get extracted', won], ['Get extracted in under 9:00', r => r.won && r.secs < 540], ['Take under 120 damage', r => r.won && r.taken < 120]] }
];
export const MBY = Object.fromEntries(MISSIONS.map(m => [m.id, m]));
const KEY = 'mi-stars';
export function bestStars() { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } }
export function totalStars() { return Object.values(bestStars()).reduce((a, b) => a + b, 0) }
export const unlocked = m => totalStars() >= m.need;
// score a finished run: [stars earned, each star's pass/fail, new best?]
export function score(m, r) {
  const pass = m.stars.map(([, f]) => !!f(r)), n = pass[0] ? pass.filter(Boolean).length : 0, b = bestStars(), best = b[m.id] || 0;
  if (n > best) { b[m.id] = n; try { localStorage.setItem(KEY, JSON.stringify(b)) } catch (e) {} }
  return { n, pass, newBest: n > best, best: Math.max(n, best) };
}
export const mmss = s => Math.floor(Math.max(0, s) / 60) + ':' + String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0');
export const starRow = n => [0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
