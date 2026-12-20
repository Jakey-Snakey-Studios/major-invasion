# Major Invasion Backlog

Target device (Jacob, Dec 20, 2026): **PC first.** Build, tune and sign off on the RTX laptop in a desktop browser (1920x1080, mouse and keyboard, controller where the game has one, 60 fps cap). The iPad mini is no longer the target or the release gate: keep touch play working where it exists, but never trade PC quality for it. Only Scrap Dome stays iPad mini first.

Stage: Rebuild (0.13.0, Dec 12, 2026); current 0.36.0 (PC first) (Horde Night prototype). One top-down game, Helldivers 1 bones. See DESIGN.md for feel targets and precedents.

## Last Block Plan (Jacob approved Phase 0, Dec 15, 2026)
Jacob shelved the game on Dec 14 ("needs too much work to get it up to par") and asked for a plan to make it solid. The game becomes **Last Block**: Brannigan with heavy weapons against zombie hordes on one city block at night. Survive the waves, then get extracted. Everything below that isn't in a phase waits or is cut.

- **Phase 0 (0.25.1, done Dec 15):** zombies only and neutral rim light restored; 32 models compressed (19.7 → 8.9 MB); version stamping. (PC first, Dec 20: the iPad Horde Test is no longer a gate; the touch cap stays 12 to 24.)
- **Phase 1 (Style Frame, Jacob approves screenshots before anything else):**
  - one art family: the staged realistic buildings in assets/city-real placed on the block, plus Brannigan and zombies with matching shading;
  - every character on the Mixamo skeleton with real death clips;
  - thinner, greyer burning-car smoke that never hides Brannigan.
- **Phase 2 (Vertical Slice, Jacob's PC pass):**
  - a 10-minute run of 5 waves, a big zombie boss, then extraction;
  - rifle, shotgun, M249, RPG and grenades, with reload and weapon-swap animations;
  - recorded footsteps and zombie sounds.
- **Cut for good:** aliens (troopers, drones, the drop ship), interiors and second storeys, squadmates. (Gamepad grenades came back Dec 20 with full controller support: RB or LB.) Close the P2 and P3 items below that depend on them.

## Direction (Jacob, Dec 20, 2026)
"I don't like some of the mechanics but I like the horde idea. I like this better in the FPS format." He picked moving the horde into Nobody Leaves Hollis Street (dead-aim, first person on the same block) rather than rebuilding this game as a free-roam FPS. Major Invasion top-down stays live at 0.36.0 and is on hold; the Horde Plan below carries over to Hollis Street. Still to ask: which of this game's mechanics he dislikes.

## Horde Plan (Jacob, Dec 18, 2026: Days Gone-style elements; picked "Build Horde Prototype")
- [x] Horde prototype: instanced baked-animation horde, Horde Night mission, adaptive horde cap, Horde Test (0.29.0)
- [ ] **Waiting on Jacob:** play Horde Night on the PC (mouse and keyboard or controller): difficulty, does it feel like a horde at the new desktop cap (0.36.0: 180 to 440, starting at 280). The touch cap stays 80 to 220 without an iPad gate
- [ ] Recorded horde sound: a crowd-of-zombies bed that swells with the horde's size and distance (Game Assets Audio: Creatures, Horror); now only the single moans and shrieks
- [ ] Prep phase with traps: scrap from crates and kills, placeable fuel spills, proximity mines and noise bombs that pull the horde onto them
- [ ] Craft on the move: molotovs and pipe bombs from scrap, rags and kerosene (quick-pick wheel)
- [ ] Noise: wandering or sleeping packs that wake to gunshots; nests to burn as objectives
- [ ] New types: a Screamer that calls the horde, small rooftop ambushers; the Marauder as the brute
- [ ] Escape on a motorbike to end Horde Night
- [ ] A bigger block with alleys and fences, so you can run the horde through narrow streets
- [ ] Horde zombies cast only blob shadows (the full zombies cast real ones); check the look on the PC

## P1 (Fix Now)
- **New heavy weapon models (waiting on Jacob's OK to download).** 0.27.0 made the pickups heavy weapons, but they still use the Remington 870, M249 and RPG-7 models. Candidates from Sketchfab (CC BY): an AA-12 auto shotgun, an M2 .50 cal, and an M134 minigun (the minigun borrows the M249 for now).
- **Replace the music (Jacob: "I hate the music").** Holst's Mars is out. Six licensed clips plus No Music sent to audition; wire in his pick. Workaround until then: Pause → Music: Off.
- [x] Look pass (Dec 13): brighter night, hero rifle torch, rim colour per side, higher camera, black road squares cut (0.22.0)
- [ ] Jacob's PC read of 0.22.0: is the night bright enough, does Brannigan stand out, does the camera feel too far?
- [ ] Burning-car smoke is a thick black column that hides Brannigan when he's beside the wreck (seen in the 0.22.0 test): thinner, greyer, or fade it near the hero
- [x] Zombies only, alien troopers/drones off (rifle held wrong, T-pose on death); rim tint that made zombies red, hero white, aliens green removed (0.25.0)
- [ ] Aliens back later: fix the trooper's rifle hold and death clip, then turn ZONLY off in actors.js
- [x] Touch buttons and HUD (Jacob, Dec 13: "fix the buttons and UI"): arc layout, counts on buttons, readable cooldowns (0.18.1)
- [x] ~~Jacob runs Benchmark on the iPad mini~~ Retired by PC first (Dec 20): the RTX numbers in 0.36.0 are the release gate
- [x] ~~Jacob runs Horde Test on the iPad mini to set the touch CAP~~ Retired by PC first (Dec 20); desktop caps set from RTX runs in 0.36.0
- [ ] Watch for "GL_INVALID_OPERATION: vertex buffer is not big enough for the draw call": logged 257 times in one RTX run of 0.34.0 (bot fight, benchmark, horde test), not seen again in four runs with every draw checked (Dec 19, 2026)
- [ ] (Touch only, no longer a gate) Touch triangles: the street alone is about 95 to 125k triangles with its shadow pass (budget 100k); fights peak at 104 calls and 160k (desktop-measured, SwiftShader). Cap cut to 12 on touch in 0.17.0; next, fewer shadow casters in the static street or merged LODs
- [ ] Footsteps for zombies and the hero, sirens, a real fire crackle: none in the library (need a recorded source)
- [ ] Jacob's device pass on the PC: feel of mouse aim and the controller twin sticks, auto-aim, roll, shot cam, readability at night, at 1920x1080 and 1440p

## P2 (Jacob Asked)
- [x] Realistic guns with a Blender pass (0.22.0) (Jacob, Dec 14: "replace these assets with more consistent pieces", "blender pass on these assets"). Picks, all Sketchfab CC BY: Remington 870 by tris09 (26e37df4c38c4e8a9da8adeb4b66bff6, 4.4k faces), M249 light machine gun by skaf13 (75cacc16a52640c7adb100d7294da244, 13k faces, cut to about 5k), RPG7 by m7md_3bdh (ba38024def3449eda57261d43ecab7db, 3.8k faces). Blender pass: real scale, grip at the origin, one worn-steel/wood/polymer material set at 512 px for phones, hand points (grip, handguard, butt, muzzle) exported as nodes for the hold. Waiting on Jacob's OK to download through the Blender add-on's Sketchfab key — Dec 14
- [ ] City kits for Hollis & 9th (Dec 14 survey): place the staged realistic buildings in assets/city-real (Chicago row, old and modular apartments, building fronts) plus Poly Haven's modular urban apartment facade, concrete barriers, street lamps, electricity poles and street seating (CC0, already in Game Assets). london.glb is 7 MB: Blender pass (decimate, atlas) before it goes in. Leave the Quaternius, KayKit and city-builder kits out: they are stylised and clash with the realistic cast — Dec 14
- [ ] Future zones need their own realistic kits (none in the library yet): docks or rail yard (containers, cranes), subway station, suburb street, hospital, the alien crash site. Search Poly Haven first, then Sketchfab CC BY, with the same 512 px phone pass — Dec 14
- [x] ~~Frame rate on Jacob's iPad~~ Retired by PC first (Dec 20): measured on the RTX in 0.36.0 — Dec 14
- [ ] A real heavy machine gun: a belt-fed model and a recorded HMG burst (the Machine Gun is an assault-rifle model with slowed rifle sounds for now) — Dec 14
- [ ] Brannigan reload and weapon-swap animations (the guns swap instantly) — Dec 14
- [x] 0.15.0 verdict (no polish, NPCs broken, textures don't match, bland terrain, bad sound): lineup audit, one material pass, set dressing, full recorded-sound rebuild (0.17.0)
- [x] Dec 12 notes: pause menu, hero rig/grip/animation, no drop pod or respawn, grenade system, pacing and optimisation, doors, plugin pass (0.16.0)
- [x] Ammo box, medkit and supply crate: free Poly Haven models (0.18.0)
- [ ] Still no free realistic match: a modern assault rifle (replaces the Mixamo-pack rifle), a frag grenade (Poly Pizza has low-poly ones), a city bus, street trees and planter shrubs. Options: Sketchfab CC BY (the jss-studio Sketchfab key is invalid, needs a new key), or Tripo/Meshy free monthly credits
- [x] Street upgrade, part 1 (Jacob, Dec 13: "the street level needs a big upgrade, needs more buildings too"): laundromat and hardware store, Poly Haven clutter, rooftop AC units (0.18.0)
- [ ] Street upgrade, part 2: a third new building in the NE checkpoint block, fire escapes and roller shutters on the city-frame facades (Poly Haven, already in Game Assets), varied frame heights, a parapet on the frame roofs
- [ ] Uncommitted lighting and camera work (brighter night, per-side rim colours, higher narrower camera, `aimTorch`) is sitting in the main checkout from the Dec 13 "Major invasion cleanup" session, labelled 0.18.0. It was never shipped; review it with Jacob and ship it as 0.18.2 on top of the street upgrade and the 0.18.1 touch controls (it also edits src/world.js)
- [ ] Interiors next: a second storey on the diner with stairs and a floor that drops (XCOM 2), and the upper floor fading when you're under it
- [x] Grenade on a controller, and full controller play: twin sticks, RT fire, A/LT roll, X reload, RB/LB frag, every menu on the pad (0.35.0). Still to do: a real-pad check by Jacob
- [ ] Pacing check with Jacob on the PC: does wave 3 still spike? (The bot never dodges, so its deaths overstate it)
- [x] Buildings and XCOM 2 style destruction that doesn't look bad; more street elements (0.15.0)
- [ ] A city bus and bus-route props (no bus model in the repo or kit; Meshy job when signed in)
- [ ] Second storey on one building with a floor that can drop (XCOM 2's falling floors)
- [x] Rebuild Review 1 notes: movement, white disc, hero tint, smoother explosions, road texture, lamp posts, scenery redesign (0.14.0)
- [ ] Street trees and planter shrubs (no realistic foliage in the library; a Meshy job needs Jacob's Meshy sign-in in the session)
- [x] Rework: cut the other modes, lean codebase, better shooting/movement feel, enemies and waves, look (0.13.0)
- [x] Apply Dead Man's Hand's lessons: one light stack, matching Meshy cast, gun on the hand bone, shot cam, telegraphs, dossier HUD, test hooks (0.13.0)
- [x] XCOM 2-style destruction: staged sandbags and barriers, exploding cars with chain reactions, toppling lamps, hydrants, storefronts (0.13.0)
- [ ] Pre-broken Blender Cell Fracture states for barriers and storefront walls (state swaps work today with scaled rubble and chunk bursts)

## P3 (Polish And Ideas)
- [ ] Squadmates: Meshy medic and heavy (rigged and animated already) following the player
- [ ] Alien brute as a static objective (needs a rig to fight)
- [ ] A real reload animation (0.16.0 tips the rifle; the Pro Rifle Pack has no reload). Strafe clips done (0.16.0)
- [ ] Retarget Pro Rifle Pack walk and crouch clips for a slow, careful mode indoors
- [ ] Objectives before extraction (destroy alien spawners), as in Helldivers 1
- [ ] Music shortlist for Jacob to audition (currently Gritty Assault and Intense Fight)
- [ ] Stalker model is still 13k triangles with four 1024 px maps on desktop

## Done
- [x] PC first: desktop high tier (pixel ratio up to 2x, 2048 shadows, horde 180 to 440), 60 fps cap, desktop key hints, 1440p HUD; iPad-gated items retargeted to the PC — 0.36.0
- [x] Controller support: twin-stick gameplay and every screen on the pad (studio pad kit) — 0.35.0
- [x] Gun hold: stock in the shoulder, hands solved onto every gun, no rifle in the face — 0.21.0
- [x] Brannigan's weapons: shotgun, machine gun and rocket launcher drops — 0.20.0
- [x] Movement and mechanics pass: running slide fixed, rifle hits harder — 0.20.0
- [x] Brannigan replaces the resistance rifleman as the hero — 0.19.0
- See CHANGELOG.md
