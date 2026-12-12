# Major Invasion Changelog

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
