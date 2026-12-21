# Major Invasion Changelog

## 0.36.1 (In Progress, Branch speed-pass) Speed Pass
Jacob, Dec 21: every game should run as smoothly as Steel Badge and Dead Man's Hand, 100+ fps.
- **No frame cap.** 0.36.0 held desktop to 60 fps; the game now runs at the screen's refresh rate.
- **Sharpness tops out at 1.5x** on desktop (was 2x). Only high-DPI screens see a difference; a 1080p laptop at 100 to 125 % scaling renders exactly as before.
- **Moon shadow every other frame** (Steel Badge's trick): still shadows unchanged, moving ones trail one frame. Same 2048 map.
- Measured (headless Chrome on the RTX 4060, 1920x1080, Horde Night with the bot, 200 to 300 zombies alive, other sessions on the GPU): frame cost median 6.1 to 7.3 ms (0.36.0: 7.2 to 8.5), slowest 5 % 9.6 to 12.0 ms (0.36.0: 10.7 to 12.0). About 140 fps on average with dips to the high 80s; the two versions' slow frames overlap within the noise.
- Where the time goes: at 640x360 a frame still costs 5.7 ms, so pixels are not the limit. The profile shows the wait for the GPU to finish the frame (about 16 % of the time), then `collide` in world.js (5 %: every enemy against every cover box), then three.js scene upkeep.
- Tried and dropped: one blast light and one fire light on PC (as on touch). No measurable gain, so PC keeps two of each.

## 0.36.0 (Dec 20, 2026) PC First
Jacob, Dec 20: every game but Scrap Dome is now built, tuned and signed off on the RTX laptop in a desktop browser (1920x1080, mouse and keyboard, controller, 60 fps cap). The iPad mini is no longer the gate; touch play is unchanged.
- **Desktop high tier.** Desktop renders at the screen's own sharpness up to 2x (was capped at 1.25x for every device) and the moon's shadow map is 2048 (touch keeps 1024 and 1.25x). The safety net that lowers resolution when frames slow is unchanged.
- **Bigger horde on PC.** Horde Night's adaptive cap on desktop is 180 to 440 zombies at once, starting at 280 (was 140 to 320, starting at 200); 480 instances per type (was 360) and room for 600 blob shadows. The desktop cap is saved under a new key, so a lower cap saved by older builds doesn't hold it back. Horde Test on desktop now steps 160, 240, 320, 400, 460. Touch stays 80 to 220.
- **60 fps cap.** Desktop play is held to 60 fps on high-refresh screens (frames are paced, not dropped on a 60 Hz screen). Benchmark and Horde Test stay uncapped so they still measure headroom.
- **PC controls and layout.** The Frag and Dash plates show their keys (G, Space), or RB and A once a controller is in use. On 1440p and larger screens the HUD, menus and results panels are 30% larger. Touch buttons stay hidden on desktop; the title already lists the keyboard and controller maps.
- **Backlog.** The iPad Benchmark and Horde Test gates are retired; device passes, pacing and look checks are now on the PC.
- **RTX check (headless Edge, muted, 1920x1080, RTX 4060):** Horde Night with the bot held 60 fps (59.6 to 60.1 every 5 s) up to 186 horde zombies on screen, 127 draw calls, 514k triangles, no console errors. Horde Test (uncapped): 160 and 240 zombies 158 fps with 95% of frames under 6.2 ms, 320 at 147 fps (12.1 ms), 400 at 102 fps (18.0 ms), 460 at 114 fps (12.2 ms), 0 hitches: Smooth Up To 460. A first run taken while other tests shared the GPU was discarded. Touch tier (?tier=touch, 1180x820) loads with 1024 shadows, the 1.25x pixel-ratio cap and its three touch buttons.

## 0.35.1 (Dec 20, 2026) Hidden Pointer
Mouse pointer hides once a controller or light gun is used; moving the mouse brings it back.

## 0.35.0 (Dec 20, 2026) Controller Support
Jacob: "Confirm that all games have controller support and are fully mapped." Before this, a controller could only pause and work the pause menu; now a whole mission plays on an Xbox or PlayStation pad.
- **Twin-stick play.** Left stick moves, right stick aims with the same auto-aim as the touch stick (let go and the aim follows the way you run). Right trigger fires, A or the left trigger rolls, X reloads, RB or LB throws a frag at the auto-aim target, Start pauses and resumes.
- **Every screen on the pad.** The studio pad kit drives the title, the mission list, the results screen, pause and settings, What's New and the benchmark results: the D-pad or left stick moves a glowing frame, A presses, B goes back (closes What's New, backs out of settings, resumes from pause, goes to the mission list from the results). Start on the title opens the missions. The old pause-menu-only controller code is folded into this, so two menu drivers never fight.
- **Controls on screen.** Once you pick up the pad, the title shows the controller map and the pause menu says "Start To Resume". Clicking, touching or pressing a key hands control straight back to the mouse, keyboard or touch sticks.

## 0.34.1 (Dec 19, 2026) Clean Pickups
Jacob: "Powerup assets are clipping and the lighting cone is not good." First pass checked on the RTX 4060 (the 0.34.0 cloud build was only checked on a software renderer).
- **Clipping.** A kill beside a wall, car or barrier dropped its pickup inside it. Every drop is now pushed clear of solid boxes first (1.05 m for a heavy weapon, 0.6 m for health and frags). The heavy weapon spins at 1.1 m long (was 1.6 m), so it turns inside its ring instead of sweeping through bodies and lamp posts.
- **Cover-post collision.** The 11 Jersey-barrier cover posts still used the old sandbag pile's 2.6 x 1.1 m box along the model's x, but the barrier is long along its z, so each one's collision sat at 90 degrees to what you see: you could walk through its ends while invisible side wings stopped bullets, zombies and pickups. The box is now measured from the model (0.84 x 3.1 m).
- **Light column.** The beam over a heavy weapon was a 7 m open cone, flat bright with a hard rim, which read as a white wedge from this camera. It is now a slim 3.4 m column that fades out towards the top.
- **RTX check of 0.34.0 (headless Edge, muted, 1180x820):** benchmark Smooth 60 (95% of frames under 6.2 ms, 1 hitch, 144 calls, 244k triangles); Horde Test smooth to 340; all seven missions with every heavy gun and frags, no WebGL errors. One earlier run logged "vertex buffer is not big enough for the draw call" 257 times; it did not come back in four runs with every draw checked, so it is in the backlog to watch. After the fixes: benchmark 161 fps average, 95% of frames under 6.2 ms, 4 hitches over 33 ms (Mostly Smooth; run-to-run noise in an uncapped headless test), no console errors.

## 0.34.0 (Dec 19, 2026) Cleaner Fights
Jacob: "Too many powerups at once. We don't need the ammo drops at all as long as we keep picking up guns. Some zombies weren't animating while walking. Remove the strike and supply drop. Frag grenade doesn't aim right make it auto aim and detonate on impact. Saw a building texture that was broken, some cars look not great. The 30 second delay before the horde is too long there's nothing to loot. Didn't like the crate one, need arrows on the screen to show where they are and enemies off screen."
- **Pickups.** No ammo drops: the rifle's spare magazines never run out (reload only), so the magazine bar is gone from the HUD. Health drops fell from 10% to 6% of kills (frags stay at 2.5%), and a kill drops nothing while two health or frag pickups already lie on the street. A heavy weapon is guaranteed every 28 kills (was 45).
- **Strike and Supply removed.** The buttons, the 1 and 2 keys and the bot's use of them are gone. (The benchmark still calls one airstrike as a fixed load test.)
- **Frags.** Tap Frag (or G / Q) and the grenade picks its own target: the zombie 3 to 16 m away with the most others inside the blast, favouring the way you face, led by its movement; with nothing in range it goes 10 m ahead. It flies straight there and goes off the moment it touches the ground, a wall or a zombie (about half a second). Right click on desktop still throws at the cursor. No more drag aiming or cooking.
- **Off-screen arrows.** Amber arrows on the edge of the screen point to supply crates, the hold circle and heavy weapons on the ground; red arrows point to zombies coming from off screen (one per direction, the nearest within 34 m, fainter further away). The Marauder, aliens, the horde's street and the landing zone keep theirs. Arrows now sit on the true line to their target and stay clear of the screen corners.
- **Horde Night.** 10 seconds to get ready instead of 45.
- **Zombies sliding.** A zombie re-used from one that had died cross-faded into its walk from the death pose, then the random start time rewound the animation clock to before that fade began, so the walk sat at zero weight until the clock caught up (it slid along frozen). In a 75 s run about one in five moving zombies was stuck; after the fix, none.
- **Cars.** The Meshy street cars (blobby, smeared paint) are replaced by nine real low-poly cars from "Generic passenger car pack" by comrade1280 (Sketchfab, CC BY 4.0): sedan, hatchback, compact, SUV, wagon, pickup, minivan, off-roader and coupe, at their real size, with the showroom paint toned down for the night street. Burnt ones have sooted windows.
- **Broken building.** The factory facades on the east side had black wedges cut into the brick beside each tall glass bay. That window piece is no longer used.

## 0.33.3 (Dec 19, 2026) Turn Card Fix
Jacob: "Stuck on the turn phone screen and breaking that screen" (Home Screen icon; the card looks wrong).
- **Turn card on the Home Screen.** The Home Screen fit stretches every full-screen layer to the real screen height, including the turn card. iOS can report the old size in the middle of a turn, which left the card at the wrong height (cut off, with the game showing under it). The card is now left out of that stretch and runs 160 px past the bottom of the screen, so it covers everything whatever size is read. Its text stays centred in the visible part.

## 0.33.2 (Dec 19, 2026) Quiet Exit
Jacob: "I closed the game and the sounds keep playing from the game on my iPhone. It's a burning sound. Also the gun sounds were not working properly."
- **Sound after leaving.** The game only went quiet when it could pause, so on the title or end screen, in Horde Test, or when it was already paused, switching apps left the sound running. That included the looping fire of the burning cars. The game now shuts all sound off whenever the page is hidden or closed, whatever screen it is on, and turns it back on when you come back. Tapping a pause-menu button no longer wakes the sound up while paused. Ending the benchmark or Horde Test now stops the street sounds too.
- **Gun sounds.** The minigun fires 25 rounds a second but was allowed only 3 overlapping sounds of a 0.6 s recording, so you heard about 4 shots a second, unevenly. Each minigun round now plays a short clipped crack plus a low body layer (every round is heard). The sound limit now counts by each sound's end time instead of waiting for the browser's "ended" signal, which Safari sometimes skips (that left guns stuck silent or thinned out late in a fight).

## 0.33.1 (Dec 19, 2026) Smoother
Jacob: "The pickups flicker. Small stutters during game play."
- **Pickup flicker.** Each pickup's glow was a new 34 ms particle spawned every frame, so two or three overlapped depending on frame timing (the brightness pulsed). In a busy fight the shared 200-particle pool also dropped them (the glow blinked out). Each pickup now owns one steady glow sprite. The blink in its last 5 seconds is unchanged.
- **Shaders compiling mid-fight.** A log of every shader compiled during four missions found four that compiled on the fly: three shadow shaders (the warm-up never rendered the shadow pass) and the blood and ichor splats (their per-splat colour made a new variant on the first kill). The loading screen now renders one real frame with the moon's shadow over the whole block, and the splat layers have their colour buffer from the start. The same log now shows none, on desktop and touch settings.
- **Falling street lights.** A lamp knocked down by a blast used to rebake the whole 256 x 256 light map (25 to 100 ms here, more on an iPad). It now rebakes only the patch its light reached, plus a margin for the blur (2.5 to 8 ms). Checked against a full bake: a handful of texels differ by 1 or 2 out of 255.

## 0.33.0 (Dec 19, 2026) Props
Jacob: "Yes" to the props pass, the last of the four visual passes. Gameplay is unchanged apart from a few new solid props (listed below).
- **New real props (Sketchfab, CC BY, credited in CREDITS.md).** A dumpster (TheMadraver), a chain-link fence (Kain Hunter), a red-brick rubble pile (3DWALKABOUT) and a concrete debris field with rebar (pranavy94). All are slimmed to colour textures only (512 px; 1024 for the fence wire, which vanished at 512).
- **The crash lot.** The bare dirt lot in the northwest corner is fenced off from the city frame (gaps left where the zombies come in). It has six brick piles, two spilled concrete-and-rebar debris fields, and weeds growing through the dirt in ragged patches.
- **Dumpsters.** Behind the hardware store, the diner and the laundromat, and two in the crash lot.
- **Solid props.** The dumpsters and brick piles block walking (low boxes, like the trash heaps); the fence and debris fields don't.
- **Rubble.** The 260 pale code-made rocks scattered evenly over the walks and lots are gone. They read as white boulders from this camera.
- **Barriers.** The white-painted concrete barrier scans read as glowing, blotchy slabs at night. Their contrast is pressed down to weathered grey concrete (both barrier kinds).
- **Hydrants.** Sunk 4 cm so the model's pale base pad sits inside the sidewalk instead of showing as a white square.

## 0.32.0 (Dec 18, 2026) The Block
Jacob: "Start Block Pass", the third of four visual passes. Gameplay, collision and the cutaway are unchanged.
- **Roofs.** The roof is what this camera sees most of a building, and it was a flat dark slab with two grey cubes. Every shop roof now has a gravel ballast deck, parapets with a metal coping strip, a packaged rooftop air unit on its curb (two fans, louvres, a duct into the deck), a pair of real condenser units (the Poly Haven model), an access hatch with a ladder rail, vent stacks, paver walkways, and skylights (exhaust hoods over the garage bays). All of it fades out with the roof when you walk inside.
- **City-frame roofs.** The buildings around the edge of the block have gravel roofs too, in world space so the stones stay the right size on every roof.
- **Plaster walls.** The plaster scan is orange paint peeling off grey render, so the diner and laundromat both came out orange with a camouflage pattern. Each now shows its own paint colour, with the bare patches a soft grey.
- **Lots.** The checkpoint lot is poured in 4.5 m concrete slabs with thin joints and rain puddles (its depth offset was also lost in a comment and is restored). The plaza has 1.2 m concrete pavers instead of small setts that read as gravel. The parking bays have concrete wheel stops.

## 0.31.1 — 2026-12-18 · iPad Screen Fit
- On the iPad played from the Home Screen, the game no longer runs past the bottom of the screen. The Home Screen fix from Dec 16 (stretch to the full screen height, made for the iPhone's black strip) now runs on phones only; on the iPad it pushed the bottom controls off the screen and made the HUD jump. Same fix as Crumple Zone 0.9.19, which Jacob confirmed on the iPad.

## 0.31.0 (Dec 18, 2026) Streets
Jacob: "Start Ground Pass", the second of four visual passes. Gameplay is unchanged.
- **Road markings.** US-style: a double yellow centre line, dashed white lane lines, stop lines across the incoming lanes and zebra crossings. All the paint is worn and chipped in world space, so no two stripes wear alike (the old markings were flat beige slabs).
- **Sidewalks.** Poured concrete in 1.5 m slabs with scored joints, each slab a slightly different shade (the paving texture read as a tiny mosaic from this camera).
- **Curbs and gutters.** The curb is flush with the walk now (it stood above it), and a concrete gutter strip runs along the road edge.
- **Puddles.** Smaller scattered patches, darker than the dry road with a soft sheen. (A glassier first try turned the hero's follow light into big beige blobs on the road; the phone check caught it.)
- **Mist.** Much fainter and finer. At gameplay zoom the 0.30.0 mist read as drifting brown smoke.
- **Lamp fix (0.30.0 follow-up).** Every lamp's arm hangs over the road, and its glow sits under the real lamp head (Jacob spotted a stray glow on top of every pole).

## 0.30.0 (Dec 18, 2026) Street Lights
Jacob: "I really like the gameplay but really hate the graphics", then "Start Lighting Pass", the first of four visual passes (lighting, ground, the block, props). Gameplay is unchanged.
- **A real night.** The sky fill and moon are about a third as strong (hemisphere 1.9 to 0.56, moon 1.85 to 0.8) and the sky and fog are near black. The street lights, fires, torch and a soft light on Brannigan now do the lighting, so the block has warm pools and dark gaps instead of an even blue-grey wash.
- **Street lights that light.** Every lamp is baked into one light map over the block (96 m, 256 texels) with shadows from the buildings, cars, barriers and walls. Every lit surface reads it: the ground, walls, cars, Brannigan, the zombies and the instanced horde. Smooth surfaces and puddles pick up a wet sodium sheen. The old fake glow circles on the ground are gone.
- **Lights where the lamps are.** Each light now sits under the lamp's real head, at the end of its arm 6.2 m up (it was a guess 2.2 m out from the model's origin, which is not where the pole stands). The lamp's collision box is on the pole too (it was 0.75 m off). A lamp knocked down by a blast goes dark and the light map is rebaked (about 60 ms on the test machine, during the blast's hit-stop).
- **Torch and hero light.** The rifle torch is brighter, longer and softer at the edge (44, 24 m, 0.75 penumbra; was 26, 18 m). A soft warm light follows Brannigan so he reads in the dark between lamps.
- **Ground mist.** A thin mist drifts along the street at ankle height, lit warm where it passes under a lamp.
- **Smoke.** Fire and explosion smoke is now grey haze, warm over fires (the smoke texture is dark, so it was drawing near-black discs).

## 0.29.0 (Dec 18, 2026) Horde Night
Jacob asked how to add Days Gone-style elements, then picked "Build Horde Prototype": prove a horde of hundreds can run before building the rest (prep, traps, crafting, noise, the bike). Only the mechanics are borrowed; the street, the cast and the weapons are ours.
- **The horde renderer (src/horde.js).** Each zombie type is one instanced mesh, so the whole horde is 3 draw calls. Its clips (run, walk, lunge, flinch, death) are baked on the loading screen into vertex animation textures (every vertex's skinned position and normal per frame, half floats), read in the vertex shader by vertex index. No skeletons or mixers at run time.
- **Horde models.** Reduced copies of the three Meshy street zombies (weld plus meshopt simplify with borders unlocked): 1,240 to 1,380 triangles on desktop, 700 to 860 on touch (the street zombies are 3,200), skin and clips kept. Checked side by side with the full models in run, lunge and death poses.
- **Same combat.** Horde zombies are ordinary enemies with a stub body, so the rifle, piercing rounds, frags, barrels, airstrikes and blasts hit them through the same code. 70 health (two rifle or minigun rounds, one .50 cal), 3.8 to 5.0 m/s (you run 5.4), 5 damage a lunge after the 0.4 s tell. A fifth of the usual pickup drops.
- **Horde Night mission.** 45 s to get ready (5 frags, an arrow to the street it comes from, shrieks and rumble in the last 14 s), then the horde streams down that street at 9 a second on touch and 12 on desktop. Once 30% are down it flanks from a side street, 30% faster. No heavy weapon at the start; one drops 25 s into the fight, then every 45 s. Stars: survive, take under 70 damage, kill 40 with blasts.
- **Horde cap.** Starts at 120 alive on touch and 200 on desktop, then adapts like the zombie cap (80 to 220 touch, 140 to 320 desktop; +20 while 95% of frames are under 18 ms, −30 past 24 ms), saved per device. The horde is twice the cap.
- **Horde Test** (title screen) now steps through 60, 100, 140, 180 and 220 horde zombies on touch (100 to 340 on desktop).
- **Fixes:** slow motion from multi-kills and big blasts is limited to once every 4 to 5 s (a horde triggered it constantly). The collision early-out now skips a box when the body is out of reach on either axis (it needed both, so nearly every box got the full test).
- **Bot tests (desktop, SwiftShader):** game logic about 1 ms a tick with 200 alive. Five fair runs of 320 to 400 zombies: four wins in 50 to 80 s and one death at 313 kills. The bot kites at full speed and aims perfectly, so it shows the loop works, not the difficulty; Jacob's iPad play sets that.
- **Memory:** the baked textures are about 6 MB on touch (only the parts of the lunge and flinch clips that play, at 20 fps). The bake adds about 2 s of loading on this test machine.

## 0.28.0 (Dec 16, 2026) Missions
Jacob, after naming Zombiewood as a game with fun gameplay: "Do the first 3" (missions with one goal each, star ratings with unlocks and replay, the weapon-swap rhythm). Only the structure is borrowed; the street, the zombies and the weapons are ours.
- **Missions.** Deploy opens a mission list: First Night (two waves), Hold The Crossroads (60 s in the circle, the clock runs only while you are inside), Supply Run (six crates in three minutes), Shotgun Wedding (80 kills, every drop an Auto Shotgun), Minigun Mayhem (survive two minutes, a Minigun every 25 s) and Last Block (the full night with the Marauder and extraction).
- **Stars.** Each mission scores 1 to 3 stars: finishing it, plus two challenges (a time, a damage limit or a kill count). The results screen ticks off each one. Total stars unlock missions 2 to 6; best stars are saved on the device. Retry, Next Mission and Missions buttons.
- **Weapon-swap rhythm.** Every mission drops a heavy weapon on a timer (22 to 40 s), marked with the gold light column.
- **Fuel barrels.** Ten red barrels on the corners. A few rounds light one, more set it off (a 5 m blast), and the blast sets off any barrel next to it. They come back when a mission starts.

## 0.27.2 (Dec 16, 2026) No More Stutters
Jacob: "the game had hard stutters." Measured in a long iPad-mode run (counting shader compiles, texture uploads and zombie builds during play):
- **The cause: transmission.** A few materials (zombie hair, the jet's and the vehicles' glass) used three.js transmission. While one was on screen, the renderer drew the whole scene a second time into a linear, untonemapped buffer, so every material compiled a second shader the first time it was seen mid-fight. About 25 compiles in the first 20 seconds, each a hard hitch on iPad Safari, plus a second scene pass every frame. Transmission is now off at load (plain see-through glass, the same from this camera).
- **Zombie pools.** The iPad pre-built 17 walkers and 7 runners, but the 0.26.0 cap of 24 plus falling bodies ran them dry, so new zombies were built mid-fight. Pools are now 26 walkers and 12 runners.
- **Warm-up.** The pickup ring and beam (new in 0.27.0), the strike jet and the drop ship now compile on the loading screen.
- **Result:** 1 shader compile during play (a shadow variant) instead of about 25, and no zombies built mid-fight.

## 0.27.1 (Dec 16, 2026) Home Screen Fix
- Fills the whole iPhone screen when played from the Home Screen. Newer iOS left a black strip along the bottom that could hide bottom buttons; the game now stretches to the full screen height (the fix Storm Talon got on Dec 13, now in every studio game).
- After turning the phone, full-screen layers no longer keep the height from the other way round (which pushed menus and the turn card's message off the screen).
- The Turn Your Phone card clears promptly after you turn the phone, and looks again once the turn settles, so it can't hang around when iOS reports the old screen size for a moment.

## 0.27.0 (Dec 15, 2026) Heavy Weapons
Jacob: "Default weapon is the rifle, make other guns upgraded heavier caliber weapons, auto shotguns, etc. Do a pass on the pickups design and environment graphics and assets. There were some invisible walls."
- **Heavy weapons.** The rifle stays the default (38 a round). Every pickup outguns it:
  - Auto Shotgun: full auto, 48 shells, 9 pellets of 24, no pump.
  - .50 Cal: 85 a round (one walker per hit), and each round punches through two more zombies at 80% damage. Cover still stops it.
  - Minigun: replaces the RPG (Jacob: "The rocket launcher wasn't very good, replace it with a minigun"). It spins up for 0.4 s, then fires 25 rounds a second (400 rounds) at 55 each, every round punching through one more zombie. You move at 70% speed while carrying it.
  The models are still the Remington 870 and the M249 (the minigun borrows the M249) until Jacob approves new ones.
- **Weapon drops.** Every wave after the first drops a heavy weapon 4 to 8 m from you. Kill drops are rarer: 2% or every 45 kills (was 3% or 30). The boss always drops one.
- **Pickups.** A ground ring in each pickup's colour (green health, amber ammo, red frag, gold heavy weapon). Heavy weapons also get a gold light column and float higher at a larger size. Pickups blink for their last 5 seconds; heavy weapons stay 40 s (others 25 s). The pickup radius is 1.5 m (was 1.3).
- **Invisible walls fixed.** I tested every collision box against what is drawn and rendered the block from above with all 276 boxes outlined:
  - The checkpoint's tarp crates drew only their straps from above. They are now Poly Haven wooden military crates, one stacked.
  - The trash-bag heaps blocked a 1.5 m square around a few bags; that is now 0.9 m.
  - The trash cans' boxes no longer cover the gap around the cans.
- **Environment.** The alien leftovers are gone:
  - A crashed, burned-out city bus and a burn scar replace the alien drop ship and its green-veined creep.
  - An armored truck holds the army checkpoint.
  - An ambulance sits in the parking lot.
  - An NYPD cruiser sits on the plaza.
  All four are from the Fleet library (CC BY 4.0), together 1.2 MB.

## 0.26.0 (Dec 15, 2026) Bigger Hordes
Jacob: "Can we add more zombies now?"
- The alive cap adapts to the device instead of a fixed 12 (touch) or 22 (desktop). Every 2 seconds of play: if 95% of frames came in under 18 ms (60 fps) and the cap is what's holding the horde back, 2 more zombies may be alive at once; if they slow past 24 ms, the cap drops by 4 at once. The range is 12 to 24 on touch and 22 to 40 on desktop.
- Waves grow with the cap, up to 50% bigger at the top of the range, so a smooth device gets a real horde instead of the same zombies arriving faster.
- The device's last cap is saved, so the next run starts 4 below it instead of at the bottom.
- Desktop keeps 43 zombies ready (was 35) so a big horde never builds new ones mid-fight. Benchmark and Horde Test are unaffected.
- The iPad mini Horde Test is still the real check: the cap only knows how smooth the game feels, not how hot the iPad gets over a long session.

## 0.25.1 (Dec 15, 2026) Faster Download
Phase 0 of the Last Block plan (Jacob: "Yes, start Phase 0").
- 0.25.0 is back: zombies only, and a faint neutral edge light in place of the red, white and green glow.
- The street, the staged city buildings, the street kit, the Poly Haven props, the stalker, the wreck and the drop ship now ship compressed (Draco): 32 models, 19.7 MB → 8.9 MB. They look the same: each was rendered before and after and compared.
- Every code file is now stamped with the version (tools/stamp.mjs, from Mech Storm), so a phone never mixes new models with old cached code.

## 0.25.0 (Dec 14, 2026) Zombies Only
Jacob: aliens "holding rifles wrong", attacks that "make them tpose when they die", "Keep this limited to zombies for now", and "zombies look red, the player looks white, aliens looked green, all in a bad way".
- Zombies only: the alien trooper and drone are no longer loaded or spawned. Their wave slots become walkers (troopers) and runners (drones, stalkers), so waves keep their size. The Marauder boss stays. Warm pools now hold more zombies instead (touch 24, desktop 36).
- Headless death check of every type (hand span and hip height through 3 s after the kill): all four zombies (worker, officer, cop, runner) fall to the street, hips at 0.17 to 0.25 m; the trooper's death clip spread its arms at chest height (the T-pose), now gone with it.
- Look: 0.22.0's per-side rim (red, cool white, green, at strength 0.9 with a squared falloff) lit most of each body from the top-down camera. Now one neutral rim for everyone with a 4th-power falloff at 0.6 (the hero slightly brighter so he reads in the horde), so the models' own textures show.
- How many at once: the game cap is unchanged (12 alive on touch, 22 on desktop). The Horde Test (0.24.0) on the iPad mini is still the number to set the touch cap from.

## 0.24.0 (Dec 14, 2026) Horde Test
Jacob: "how many zombies can we add before we hit the limit for the ipad mini", then "Yes, add it".
- Horde Test on the title screen (or `#horde`): the bot plays while the test holds 12, 20, 30, 40, then 50 zombies alive (walkers and runners topped up 11 to 17 m out, the director paused), 3 s warm-up and 9 s timed per step. It stops early if a step's slowest 5% go past 40 ms.
- The card shows "Smooth Up To" (the biggest step with 95% of frames under 18 ms and at most 2 hitches), the game's current cap (12 on touch, 22 on desktop), and per step: frame rate, 95% frame time, hitches, draw calls and triangles.
- Tested in headless Edge on the RTX 4060, muted: 50 zombies smooth there (239 draw calls, 382k triangles). The title buttons fit at 1180x820, 844x390 and 393x852. The iPad mini number needs Jacob's run.

## 0.23.0 (Dec 14, 2026) Real Guns
Jacob: "replace these assets with more consistent pieces", "blender pass on these assets".
- The stylised Quaternius guns are replaced by realistic PBR models from Sketchfab (CC BY): Remington 870 (shotgun), M249 (machine gun, now a real belt-fed one), RPG-7 (rocket).
- Blender pass (tools/gun_pass.py, background Blender): world transforms baked, parts joined, muzzle to +X, real length (870 1.06 m, M249 1.04 m, RPG-7 1.3 m), origin at the right-hand grip, M249 bipod legs removed and cut from 13.3k to 5.7k triangles, weighted normals, opaque materials. The grip, handguard and muzzle points go to guns.json and drive the hold (left hand on the pump, the M249 handguard, the RPG tube). The RPG is lifted onto the shoulder.
- Textures 512 px WebP with meshopt: 185 KB, 202 KB and 145 KB (were 1.1, 1.0 and 4.2 MB).
- Checked on him in the lineup from three sides and fired in the Showcase demo; no console errors.

## 0.22.0 (Dec 14, 2026) Night Lights
Jacob: Major Invasion "needs too much work to get it up to par"; he chose to fix the look first. A Dec 13 playthrough of 0.17.0 found the night murky (dark blue on dark blue), the hero lost among the horde, black squares on the road and tall lamp posts leaning across the screen.
- Brighter night: exposure 1.0 to 1.22, moon key 1.15 to 1.85, sky fill 1.45 to 1.9, a lighter fog and background (0x141d2a) at about half the density.
- A rifle torch: one spot light (no shadow) ahead of Brannigan along his aim, off when he's down.
- A rim colour per side again (0.17.0 had made it one for everyone): Brannigan cool white, zombies red, aliens and the Marauder green; the rim is wider (squared, not cubed).
- Camera: 24.5 m up and 11.4 m back (was 17.5 and 10.8) with a narrower lens (27 degrees, was 36), the same width of street in view; tall props lean far less at the screen edges.
- The black squares were the patched-asphalt decals: cut. Tyre tracks 22 to 10. Lamp heads no longer cast shadows.
- Tested headless (Edge, muted) with the bot at 1180x820 and 844x390: no errors, 59 to 89 draw calls in fights.

## 0.21.0 (Dec 14, 2026) Gun Hold
Jacob: "hes holding his gun wrong work on that its a big focus".
- The retargeted Pro Rifle Pack aim put the rifle at mouth height on Brannigan (taller, longer neck than the source soldier): the gun ran through his jaw, his head bowed into it, and the barrel pitched at the ground while running.
- The gun now rides his upper chest (Spine2), 10 cm lower and 5 cm out to the right of where the mocap held it, stock in the shoulder pocket, barrel kept level in the world. Both arms are solved onto it every frame with two-bone IK (elbows down, the right one out), hand angles taken from the mocap's own grip; each gun sets where the left hand goes on its handguard. Neck and head are lifted to look along the barrel. The reload tilt rides on top. Cost: 0.03 ms a frame.
- Checked by eye in the lineup from the game camera and from the side: idle, run forward, run left, with all four guns.

## 0.20.0 (Dec 14, 2026) Brannigan's Guns
Jacob: "Yes, add weapons" and "needs a movement and mechanics pass" (running looked wrong, shooting felt weak).
- Running: the template stripped the hips' x and z travel, but Blender rigs export with the armature turned 90 degrees, so in the hips' parent space z is up. That kept the forward travel (he slid 1.95 m and snapped back every cycle) and flattened his bob. cast.js now finds the up axis from the rig and strips the two flat axes. Checked in the game: right run clip for each direction, 0 m hip drift.
- Weapon drops: a shotgun, a machine gun and a rocket launcher (Quaternius Ultimate Gun Pack, CC0) drop from kills (3%, troopers 10%, the boss always, and at least one every 30 kills; the first can come after 16). Walk over one to swap it in; when its ammo is spent the rifle comes back. The HUD shows the weapon and its ammo, and a banner names the pickup.
  - Shotgun: 18 shells, 9 pellets of 17 with distance falloff, heavy shove and stagger, pump between shots.
  - Machine Gun: 160 rounds at about 15 a second, 30 a round, you move at 85%.
  - Rocket: 6 rounds, 40 m/s with a smoke trail and back-blast, bursts on the first body or cover (radius 4.6, 240); your own blast hurts at 45%.
- Rifle punch: 38 a round (walkers drop in two, was three), a white flash on every body hit, 60% stagger on heavy hits, more shove, kills thrown further, a harder camera kick and a thicker body layer in the shot. The boss gets 4700 health (was 4200) to match.
- Sounds: the SPAS-12 blast and pump (Pole Position), the launch cut from Pole Position's Warfare 2 RPG recording, all mono at -16 LUFS. The machine gun uses the rifle takes slowed and thickened; the library has no recorded heavy machine gun yet.
- Tested with the sound off: each weapon fired and killed in the Showcase demo, the bot picked up a rocket by itself, the HUD fits at 393x852, 844x390 and 1180x820, no console errors.

## 0.19.0 (Dec 14, 2026) Brannigan
Jacob: Brannigan "and his weapons should end up in major invasion not a new game", and he replaces the soldier.
- You play Brannigan, the leather-jacket brawler from Knuckle Row (Meshy model, rigged on Mixamo), in place of the Meshy resistance rifleman. The name plate and the dossier portrait show him.
- The Pro Rifle Pack moves (aiming idle, eight-way runs, deaths front and back) are baked onto his own Mixamo skeleton in Blender (tools/brannigan_build.py). His rig rests in an A-pose and the pack's in a T-pose, so each bone is turned to the pack's rest direction before the motion is copied; without that his arms stayed in a boxer's guard.
- The chest-aim twist finds his Mixamo spine bones; his death pose is kept on the street like the enemies' deaths.
- Sizes: 15k triangles and 704 KB on desktop, 7k triangles and 503 KB on phones and iPads (meshopt and WebP).
- Tested in the browser pane: Showcase demo at desktop size and on the phone preset (loads the phone model, 11 clips, no console errors), and his poses checked clip by clip in the ?lineup view.

## 0.18.1 (Dec 13, 2026) Touch Controls
Jacob (screenshot of 0.18.0 in the browser pane): "fix the buttons and UI".
- Reload, Frag and Dash: 72 px (62 px on phones, was 66x58), in an arc around the bottom-right corner (Brawl Stars style) instead of a row floating 170 px up the right side; the corner stays free for the aim stick.
- The frag count and dash charges are on the Frag and Dash buttons; the separate Frag/Dash chips under the card are hidden on touch. Frag dims at zero.
- Strike and Supply: the recharge shade sits behind the label (it covered the word before), the label dims while recharging, and the seconds left show in the corner. 72x66 on touch; the two no longer touch or overlap on phones.
- Tested headless (Chrome, no window) at 1180x820, 1133x744, 844x390, 1190x1030 and desktop 1440x900; taps on Reload, Dash, Frag and Supply checked on iPad and phone sizes.

## 0.18.0 (Dec 13, 2026) Street Upgrade
Jacob: "The street level needs a big upgrade, needs more buildings too", and the model list should come from free sources.
- Two new enterable buildings on the XCOM 2 kit (breakable walls, cutaway, doors, signs, awnings, interiors): LAUNDROMAT on the SE plaza (washers along the back, a folding table) and HARDWARE on the crash-site block (stocked shelving, a counter).
- Street clutter from Poly Haven (CC0), downloaded into Game Assets/Models/Poly Haven and slimmed to 300-1,700 triangles with 256 px textures (assets/ph): trash-bag and box heaps against the city frame and the building walls, utility boxes on the kerbs, stacked military crates and jerrycans at the checkpoint, planters by the laundromat door, AC units on the city-frame roofs (5 per roof on desktop, 1 on touch). All static and baked into the merged level draws.
- Pickups replaced with Poly Haven models: ammo can (was the Quaternius sci-fi box), first-aid case (was the sci-fi health pack), wooden military supply crate (was a green-tinted tarp crate).
- Budget (touch tier, gameplay camera, 9 spots): draw calls unchanged (48-88), triangles +4k to +13k per spot (the hardware store and its shadow are the largest share).
- Still open from the model list: a modern assault rifle, a city bus, street trees and shrubs (Poly Haven's foliage is 27k-2M triangles; no free realistic match found).

## 0.17.0 (Dec 12, 2026) Polish
Jacob on 0.15.0: "no polish, not ready, way too buggy… The bullet play is the only thing I like." Problems named: NPCs broken, textures and shading don't match, terrain bland; then "sounds are also crap". Feature freeze: no new systems, the shooting untouched; finish or cut.
- NPC audit: a debug lineup (`?lineup`, `__mi.LINEUP`) poses every character in every clip from the game camera and close up, and reports bone height, bounding box and root drift per clip.
  - Found 8: stalker prowl sinks 0.42 m and it has no hit or death clip; cop death ends 0.75 m in the air; Marauder death ends about 1.4 m up; zombie deaths float about 0.15 m; the hero's Meshy roll tears the rifle out of his hands; troopers have no weapon; only the hero and the Marauder cast real shadows; each type had its own rim tint.
  - Fixed 7: dying bodies are kept on the street (lowest joint 6 cm up); troopers carry the rifle, fitted right hand to left hand in their shooting pose and darkened to their look; the roll is a dash (run clip at double speed, slight lean); every character casts a real shadow; one rim colour for all.
  - Cut 1: the stalker (runners take its slots).
  - Accepted: the drone has no clips (a rigid flyer); the trooper's hit reaction is a brief arms-out flail.
- One look:
  - One material pass over the whole street at boot (`unifyWorld`): albedo capped, roughness at least 0.45 unless wet, metalness capped unless metal, normal maps dropped (one policy, no mismatched bumpiness at this camera height).
  - A cool moonlit grade (key 0xb4c6e6, fill 0x4d6a9c), darker blue fog, lamp light pools under the lamp heads instead of the posts, two more lamps at the crossroads.
- The street (all from Jacob's library, ambientCG CC0 decals in one atlas, one draw each): tyre tracks, patched asphalt, grime streaks down the facades; alien growth spreading from the crash site with faint veins; flashing red and blue beacons at the police line.
- Cut: street trees and litter (no realistic trees or litter in the library; the Meshy jobs still need Jacob's sign-in).
- Sound, rebuilt from recorded Sonniss GDC sources only (73 files, 1.75 MB, all mono, peaks under -1 dBFS; sustained sounds at -16 LUFS, short transients held by their peaks):
  - Rifle: close crack from six AK 5 takes (round robin, never the same twice), a body layer an octave down, and a distant tail (SVD 30 m, AK5 hall), plus brass about one shot in three.
  - Bullet hits by surface: concrete, metal, cars, glass, flesh, alien, with the odd ricochet. Windows shatter.
  - Voices: zombie moans and deaths, runner shrieks, trooper growls (on aim too), drone chirps; the Marauder roars and stomps. Capped at two voices per type so a horde murmurs.
  - Explosions: blast + distant low layer; ambience and music duck under them for about a second.
  - Distance falloff and stereo pan by where the sound sits on screen; a bus compressor with headroom.
  - Ambience: a filtered distant city, wind gusts, fire hiss near fires, the crash-site hum near the crash site.
  - Menu clicks, pin pull, magazine and bolt foley.
  - Music: Holst, Mars (public domain band recording) cut to start loud; the boss gets the climax. The synthetic OpenGameArt tracks are gone.
  - Cut: footsteps for zombies and the hero (no human footsteps in the library), sirens and fire crackle (none in the library; the fire bed is a recorded hiss).
- Touch: at most 12 enemies alive at once (was 16).



## 0.16.0 (Dec 12, 2026) Squared Away
Jacob on 0.15.0: "needs a lot more, but it's made progress. The gunplay is good, I like the instant fire/hit." Gunplay untouched.
- Pause menu: plate button under the objective, Esc or P, a controller's Menu button (D-pad or stick plus A to choose, B to back out). Resume, Restart, Settings (Motion, Sound 100/50/Off, Music, saved on the device), Quit To Title. Auto-pauses when the page goes to the background or the window loses focus. A held grenade is put away on pause.
- Hero fixed. He was the Meshy rifleman on Meshy's own auto-rig clips. The rifle was oriented to the body in "Run and Shoot", so it hung vertically between hands clasped at the chest. Now:
  - Mixamo's Pro Rifle Pack (idle aiming, eight-way runs, two deaths) is retargeted offline onto the Meshy skeleton (A-pose to T-pose by matching bone directions; `tools/retarget`).
  - The rifle lies along right hand to left hand in the aim pose, so both hands stay on it in every clip.
  - The body faces the aim, the run clip follows the move direction relative to it, and the stride phase carries across direction changes.
  - The chest twists until the barrel itself points at the aim.
  - Reload tips the rifle down and in.
- Death is death: no drop pod and no reinforcements. You start on the street, one life; the Lives plate is gone.
- Grenades:
  - Hold right click or G/Q to aim. A dotted arc and a 5 m blast ring show where it will settle, and the ring reddens as the 2.4 s fuse burns.
  - Release to throw. Cook too long and it goes off in your hand.
  - Real bounce and roll (ground and cover), a clink on each bounce, a dust shockwave and extra hit-stop on the blast.
  - Touch: press Frag and drag out to aim (direction and distance; the button reads Drag). A tap still quick-throws at the auto-aim target, at least 6 m out.
  - You can't fire while holding a grenade.
- Doors: double glass doors in every door opening (one instanced draw). They swing away from whoever walks up (you or the invaders), close behind them, shrink to waist height in the cutaway, and blow off when the wall is hit by a blast.
- Pacing (one life):
  - Waves of 20, 32, 40 and 51 enemies (were 26, 52, 71 and 90).
  - An 11 s breather between waves with a countdown, a field dressing (up to about +38 HP) and a ready resupply.
  - Pods ease off when you're hurt or swamped, and arrive three times as fast when the street is nearly empty.
  - The extraction hold is 30 s (was 40). Trooper rounds 7 (was 8), drone bolts 8 (was 10); your own blasts only hurt you inside 70% of the radius.
- Performance:
  - The horde casts no real shadows (blob shadows only; the hero and the Marauder keep theirs), and the horde is frustum-culled off screen.
  - Every texture uploads on the loading screen, so a new enemy type doesn't hitch.
  - The grenade preview runs once per rendered frame.
  - Cloud measurements on the tablet tier: an empty street is 49 draw calls; heavy fights peak at 84–107. A two-minute mission shows no leak: GPU geometries settle at about 107 and textures at about 129.

## 0.15.0 (Dec 12, 2026) Buildings
- Three buildings built from a modular XCOM 2 style kit on a 3 m grid: a diner (SE), a pharmacy (NE) and an auto repair garage (SW). Storefront windows and doors, a lit sign and striped awning on each front, furnished rooms (diner booths and counter, pharmacy shelves, garage lifts, drums and bench)
- Destruction with authored states: every wall piece goes intact, then damaged (notched top, holes, glass gone, chunks at its foot), then destroyed (rubble heap, room exposed). Only blasts break walls (frags, airstrikes, car and drone explosions); cover drops from full to waist-high to none, and enemies re-path through the gaps. Knock out a third of a building's walls and the roof caves in
- Cutaway: inside a building, or just north of it, the roof and awning fade and the walls drop to waist height
- Street elements: power poles with sagging wires along Hollis, two sandbag nests, scaffolding on the pharmacy, a fenced garage yard, newspaper boxes, rubble piles
- Benchmark: its heavy moments now include blowing open the nearest building wall
- Cost: each building is one wall mesh (rebuilt only when a piece changes state or the cutaway toggles), one roof, one sign; interiors and street extras merge into the level's baked meshes
## 0.14.1 (Dec 12, 2026) Benchmark
- Benchmark button on the title (or `#bench`): a 45 s auto-played fight with an 18-enemy wave, an airstrike and car blasts, then a results card measured on the device itself (average fps, 95th-percentile frame time, slowest 1%, hitches over 33 ms, peak draw calls and triangles, resolution scale, screen, tier) with Copy Results. iPad numbers now come from the iPad, not a desktop GPU.
## 0.14.0 (Dec 12, 2026) Street Level
Jacob's Visual Editor notes on 0.13.1 (Rebuild Review 1): "movements are broken" (twice), "whatever this light is it needs to go", greenish shading on the hero, explosions "not bad, polish to look smoother", "weird road texture", "broken shadow and lamp post", "can we do better on terrain/scenery design? It all looks so disproportional and bland."
- Movement: every clip is now in place. The root bone's horizontal travel is stripped at load (Run and Shoot moved the hero 1.4 m per cycle and the roll 3 m, so he slid and snapped back). Each walk or run clip's stride is measured at load (from root travel, or from how far a foot sweeps for in-place clips), and playback speed follows the real ground speed for the hero and every enemy, so feet don't slide.
- Twin-stick body: the legs face the way you move (running backward when you aim behind you), and the chest turns to the aim across three spine bones after the animation.
- A real rifle-ready idle: legs and hips breathe with Idle, the upper body holds the Run and Shoot aim pose the rifle is fitted to (two hands on the gun). The slowed walk-while-shooting stand-in is gone.
- The white disc: an explosion light's fade was squared without clamping, so after it ended its brightness climbed again without limit (44,000 by mid-mission). Clamped; nothing blows out now.
- Hero colour: the teal rim light that read as green is now a faint neutral rim.
- Explosions: the fireball flipbook blends between frames; softer, darker, longer smoke; fewer and smaller debris chunks; a gentler glow.
- Roads: one plane per street piece (the crossing was covered twice, which drew dark seams); asphalt sampled in world space at two scales so it doesn't visibly tile; cracks darken instead of pasting a second texture; finer wear; puddles are a soft sheen instead of dark stains.
- Street kit (shared Meshy props from Crumple Zone, real-world size): street lights (6.6 m, the decimated lamp had lost its head), hydrants, Jersey barrier cover, benches, two bus stops, bins, cones and barrels at the checkpoint, and parked cars (sedan, hatchback, SUV, wagon, pickup) painted in eight muted colours; the parking rows use the light versions.
- Scenery: raised concrete planters with overgrown grass and benches in the plaza; the SW parking lot is asphalt and the NE checkpoint a concrete slab, so the four corners read differently.
- Camera: about 15% closer, so people and props read at their real size; the shot cam leans toward the action but keeps the hero in frame.
- Airstrike jet: smaller and low, crossing the frame fast instead of flying through the camera.
- Drop-in: a real impact (blast, debris, a ring of dust, heavier shake).

## 0.13.1 (Dec 12, 2026) Smooth And Clean
Jacob on 0.13.0: "big win on the gameplay, but a failure on graphics and framerate" (laptop: low framerate, choppy animations, broken cars and assets; lighting broken during gunfire). Then: 60 fps on iPad and phones is the target, the laptop is gravy; one shadow quality across the whole game.
- Triangles: every level prop decimated for the top-down camera (`assets/lo/`): street lamps 13.9k to 0.9k, concrete barriers 10.7k to 0.5k, cars about 18k to 4k (number plates, badges and interiors removed), facade kits down by about 60%, tanks, crates, hydrants, trash cans and stoves cut to match. Enemies 5.5k to 11k down to about 3.2k (Marauder 6k), stalker 13k to 4.5k, dropship 90k to 8k, jet 16.6k to 4k.
- Quantized models are unpacked to plain floats on load, so merged and transformed geometry can't come out scrambled (the spiky "broken" shapes).
- Cover posts: Poly Haven Jersey barriers replace the Meshy sandbag pile, which read as a wrecked car from above.
- Lighting: one dedicated muzzle light follows the gun with a smoothed envelope while firing (no per-shot light pool, so no strobing and no bleached disc); smaller, fainter muzzle glow; enemy shots are sprites only; explosion flashes capped. The light count never changes (no shader recompiles).
- Shadows, the same everywhere (studio rule): one 1024 PCF map on every device; casters are characters, cars, landmarks, cover and lamps; small clutter, facades and debris receive only.
- Animation: every on-screen enemy animates every frame (only off-screen ones update at half rate).
- Resolution: the automatic drop stops at 1.0 on desktop and 0.85 on touch (was 0.75, which looked blurry).
- Gameplay runs in steps of at most 1/30 s, so a slow frame never changes how the game plays.
- Fill rate (the real bottleneck on iPad-class GPUs, found on the laptop's Intel UHD): the image-based environment light is gone (a brighter sky fill instead), the big ground plane is drawn after the roads and walks so the depth test skips what they cover, and the ground grime reads a baked noise texture instead of hashing noise per pixel.
- Fixed: live street cars were baked twice-transformed, so their bodies were drawn metres away from where they stood (the "broken cars"); bodies, glass and collision now line up.
- Burnt cars: blackened, glass gone, settled low and slightly tilted, with a scorch mark; a damaged car darkens before it smokes. The damage vignette is a short edge pulse.
- Testing: `?tier=touch|phone|desktop` and `?pr=` force a device tier and pixel ratio.

## 0.13.0 (Dec 12, 2026) Rebuild
Jacob: "major invasion needs a rework, it's too bloated for how not good it is." Kept: top-down only (Helldivers 1). Fresh, small codebase.
- Cut: the side-scroller, isometric prototype, classic street shooter, style frame and vehicle mode (`drive/`), plus every asset only they used (history keeps them). Old `top.html` links forward to the game.
- Code: `index.html` (30 KB) plus seven modules in `src/` (about 125 KB in all) instead of one 119 KB file and four other games' worth of pages. No more Rapier, recast or three.quarks: steering plus a 1 m flow field, our own batched particles.
- Hero: the Meshy resistance rifleman, so hero and invaders share one look; a rifle seated on the right-hand bone (Dead Man's Hand's attach method, oriented from the shooting pose). Dossier card with a portrait rendered from the model.
- Feel: instant hitscan shots with tracers, spread bloom, camera kick, brass, lingering gunsmoke, ricochets on cover and dust on misses; hit-stop on every kill; roll with brief invulnerability; reload drops the mag; sidearm never runs dry; floating twin sticks with a 24 degree auto-aim cone on touch, a mouse magnet on desktop.
- Enemies, each with a tell before it hurts you (Into the Breach, XCOM 2, Enter the Gungeon): walker and runner lunge rings, alien trooper aim lasers then a dodgeable 3-round burst, stalker leap lines, drone charge glow, Marauder plasma rings, charge lanes and a roar that calls a horde.
- Waves: pods from just off screen up to an alive cap, the Left 4 Dead Director idea of easing off while you're hurt, a short relax between waves; four waves, the Marauder, then hold the LZ for the dropship. You drop in by pod and get two reinforcements.
- Destruction the XCOM 2 way (pre-made states, no runtime fracture): sandbags and concrete barriers go intact, damaged, rubble and the cover drops full to half to none (the nav grid follows); street cars blow up into burnt shells and chain into each other; lamps topple and go dark; hydrants burst and spray; ground-floor storefronts blow open to show the room behind.
- Shot cam: slow motion, a punch-in and a cold grade on multi-kills, airstrike hits and the boss kill.
- Look: one light stack on every device (Dead Man's Hand's recipe): AgX tone mapping, exponential fog, a sodium-amber key, cold blue fill, alien green for every alien threat. Lighter cast with a rim; mid-dark world.
- HUD: field dossier plates in Big Shoulders Stencil and IBM Plex Sans Condensed, Title Case, minimal words; themed reticle sticks and action plates on touch. Motion setting (Full or Reduced shake and shot cam).
- Phones and tablets load lighter Meshy characters (about 6k triangles) and 512 px cars.
- Size: about 22 MB to download on an iPad (was 37 MB); see the performance table in the Projects doc.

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
