# Major Invasion Changelog

## 0.12.0 (Dec 12, 2026) Night Look
- Lighting: a cooler moon with a lifted fill, warm sodium pools under the street lamps, fires that cast flickering light on the street, and soft contact shadows under every wreck and barrier
- Street grime in the shaders: cracked asphalt patches, oily wear and wet puddles that catch the lamps, all placed in world space so nothing visibly tiles; worn, broken lane paint; grimy sidewalks and plaza
- Manhole covers, oil stains and a few hundred bits of rubble and broken concrete along the curbs and around the crash site
- Desktop post-processing: bloom on fire, muzzle flash and lamps, a teal-and-amber night grade and a soft vignette (phones and the iPad keep the plain render for frame rate)

## 0.11.0 (Dec 12, 2026) Hollis & 9th
- The level is now the real crossroads: Hollis and 9th Avenue cross at the centre with crosswalks, lane lines, sidewalks and curbs, street lamps along both streets, and a sandbag post in the middle of the intersection
- Real city buildings (Poly Haven facades) frame the north, west and east edges; a broken brick wall closes the south
- Four zones, each with its own cover: the alien crash site (NW, ruined foundations, scorch and fires), an army checkpoint (NE, sandbags, barrier lines, supply crates, a burnt-out tank), a parking lot (SW, rows of wrecked cars on painted bays), and a plaza (SE, paving, grass beds behind low brick planters, the downed walker)
- Landmark collision follows each wreck's real footprint, and an enemy wedged out of sight for 8 s comes back in elsewhere, so waves can't stall

## 0.10.2 (Dec 12, 2026)
- Loading no longer freezes at 97%: a model that fails to download (GitHub Pages briefly returns errors while publishing) is retried twice, optional models are skipped if they still fail, and a real failure shows Tap To Retry

## 0.10.1 (Dec 12, 2026) Meshy Cast
- Hordes now mix four zombies: the original cop plus three new Meshy zombies (worker, officer, runner); runners sprint
- Aliens alternate between the rifle-armed soldier and a new Meshy alien trooper
- New alien drone model (Meshy)
- Twelve sandbag barricades (Meshy) as low cover around the field

## 0.10.0 (Dec 12, 2026) Swarms And Landmarks
- Sidearm (Helldivers style): when the rifle and spare mags run dry the pistol comes out, slower but never empty, so you can always fight back; any ammo pickup or resupply puts the rifle back
- Swarms: bigger waves (13 to 31 enemies), zombies arrive in hordes of four, up to 20 at once (13 on phones and tablets), faster spawns, and the last few stop hanging back and come for you
- New enemy, the Stalker: a fast skittering insectoid that weaves in and pounces (from wave 2)
- Landmarks from the library: a crashed alien ship, a downed walker and two burnt-out tanks, each still burning, plus craters across the field
- Real pickups: ammo crate, medkit and grenade models (Quaternius, CC0) instead of glowing orbs; the resupply drop is a tarp-covered supply crate
- Pistol sound: Desert Eagle (Pole Position, Sonniss)

## 0.9.4 (Dec 12, 2026)
- Enemies use the gaps: when cover is blown away, the pathfinding map rebuilds (about 30 ms) so zombies and aliens charge straight through instead of walking around barriers that are gone

## 0.9.3 (Dec 12, 2026) Simulated Explosions
- Every explosion now plays a real fire-and-smoke simulation (Blender Mantaflow, rendered from the game's camera angle on Jacob's RTX 4060) as a 36-frame flipbook: the fireball blooms, cools to red and rolls into black smoke that clears, on top of the particle sparks, debris and scorch

## 0.9.2 (Dec 12, 2026) Destructible Cover
- Concrete barriers shatter in blasts (frags, airstrikes, the Marauder's leap is next): pre-cut shards on real physics bodies fly, bounce off cover and settle as rubble, with a recorded stone-impact crunch. The gap opens: no more cover there

## 0.9.1 (Dec 12, 2026) Real Sounds And Craft
- Real recorded gunfire (AK 5 from the Warfare 2 library, two alternating takes), a realistic explosion with a distant tail, real magazine, bolt and shell-casing sounds
- Airstrike: a Northstar fighter streaks over the street before the bombs land
- Extraction: the Drop Ship flies in, hovers and settles on the pad

## 0.9.0 (Dec 12, 2026) Top-Down
- Helldivers 1 ammo: 5 spare mags (max 6), a reload throws away the rounds left in the magazine, 1.5 s reload that slows you down, mags drop from kills
- Recoil: the rifle kicks back, the chest jolts, the camera kicks, and spread grows with sustained fire and while moving
- Stratagems: Airstrike (a fighter jet streaks over, five bombs walk along your throw) and Resupply (a pod slams down, crushes what's under it, refills mags, frags and some health)
- Extraction: after the Marauder, hold out 45 s while the horde keeps coming, then get aboard at the LZ
- Scorch marks use a real scorch texture instead of black smoke blobs
- Fixed an explosion that went off on the player at the start of every game
