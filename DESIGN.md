# Major Invasion: Rebuild Design

## 0.29.0 Horde Night (Dec 18, 2026)
Jacob asked how to add Days Gone-style elements. What carries over to a top-down game: the horde as one swarm of hundreds that flows through streets; a prep phase before it arrives; traps and chain explosions; crafting from scrap; noise that draws packs; special types (a Screamer); escape on a bike. Built first: the horde itself (instanced, baked vertex animation, 3 draw calls) and one mission around it. The rest is in BACKLOG.md, in that order. Only the mechanics are borrowed, never Days Gone's names, characters or look.

## Rebuild (0.13.0, Dec 12, 2026)

Jacob: "major invasion needs a rework, it's too bloated for how not good it is." Kept: top-down only (Helldivers 1: "top down, action, good bones"). Lean rebuild. Worst parts to fix: shooting and movement feel, enemies and waves, look.

## Feel Targets (Written Before Code)

Sources: Helldivers 1, Alienation, Enter the Gungeon, Nuclear Throne ("The Art of Screenshake"), Gamasutra's dual-stick controls write-up (radial dead zones, never snap aim, ~30° auto-aim cone projected onto the stick, subtle sticky aim).

**Movement**
- Top speed 5.4 m/s; reach it in about 0.12 s (accel 45 m/s²), stop in about 0.15 s (decel 36 m/s²). Weight without slide.
- Body turns toward the aim at 20 rad/s (no snapping); legs blend 8-way run clips by move direction relative to facing.
- Dash: 0.2 s burst at 15 m/s with brief invulnerability, 2 charges, 2.4 s recharge. The escape verb against telegraphed attacks.

**Shooting**
- Fire on the same frame as input. Hitscan rounds with a bright tracer that lives 50 ms; never a slow glowing projectile.
- Rifle 600 RPM, 30-round mag, 1.4 s reload that drops the rest of the mag (Helldivers), spare mags from drops and resupply. Sidearm never runs dry.
- Spread starts at 1°, blooms 0.6° per shot to 5°, recovers in 0.35 s.
- Every shot: muzzle flash sprite + light, camera kick 0.10 m back along the aim, ejected brass, recorded sound with ±6% pitch.
- Every hit: blood/ichor puff, small knockback (0.7 m/s), flinch on 30% of hits. Kill: 35 ms hit-stop, a bigger knockback, the death clip, a blood decal.
- Explosions: 80 ms hit-stop, camera trauma 0.6, flipbook fireball, sparks, smoke, debris and gibs, scorch decal, bodies thrown.

**Touch Aim Assist**
- Floating twin sticks (each appears where the thumb lands). Radial dead zone 0.18. Fire while the right stick is past 0.4.
- Auto-aim: the nearest enemy inside a 24° cone (input projected onto the target direction) and 24 m wins; aim rotates toward it at 14 rad/s. Mouse gets a 1.2 m magnet around the cursor.

**Enemies (each with a readable tell)**
- Walker zombies: slow hordes; 0.45 s lunge tell (red ring) before a bite.
- Runners: fast, low health; 0.35 s pounce tell.
- Stalker: weaves in, 0.55 s leap tell (line on the ground), long pounce.
- Alien trooper: holds 9–15 m, red laser for 0.8 s, then a 3-round burst of fast visible shots that a dash dodges.
- Drone: circles at height, glows for 0.7 s, then fires a bolt.
- Marauder (boss): plasma lob with a landing ring (1.1 s), a charge with a lane tell, a roar that calls a horde.

**Pacing (Director)**
- Waves build up, peak and relax: pods enter from street mouths every 2–5 s up to an alive cap (22 desktop, 16 tablet, 12 phone); a 6 s relax between waves.
- Targets for the bot playtest: under 20% of mission time with no enemy on screen; 5–9 enemies on screen on average in waves, peaks of 15+; the mission runs 6–9 minutes.

**Look**
- Night city at Hollis and 9th: cool moon key, warm sodium pools, fires on wrecks, fog. One ground draw (shader blends asphalt, paving and dirt from a zone map with lane paint), static props merged per material, buildings frame three edges.
- Budget: under 150 draw calls in a full fight, phone textures 512 px, whole game under 40 MB.

## Precedents Used (Quick Consult, Dec 12)

- **Pacing:** Left 4 Dead's AI Director (Valve, 2008) shapes intensity into build-up, sustained peak, peak fade and relax ([Michael Booth, "The AI Systems of Left 4 Dead", 2009](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf)). Here: pods every 1.6–3.4 s up to an alive cap, pods slow while you're under 35 health (peak fade), a 6 s relax between waves. Helldivers 1 (2015) escalates with reinforcements rather than timers (general knowledge).
- **Telegraphs:** Into the Breach (2018) shows every enemy's next action; XCOM 2 (2016) draws aim and overwatch lines; Enter the Gungeon (2016) gives each enemy a readable wind-up before it fires (general knowledge). Here: lunge rings, alien green aim lasers, leap lines, boss slam rings and charge lanes, all before damage.
- **Destruction:** XCOM 2 (2016) degrades cover with pre-made damage states and opens building fronts with explosives (general knowledge); Broforce (2015) is the opposite end (everything destructible), too costly for an iPad mini. Here: intact, damaged and destroyed states swapped on damage, cover full to half to none, nav grid rebuilt.

## 0.16.0 Consult: Grenades, Pacing, Buildings (Dec 12, 2026)

Quick consult (GameGene plus general knowledge). GameGene had strong pacing records and nothing on grenade handling or real-time cutaways; those rest on general knowledge, marked so.

**Pacing (one life now).**
- Left 4 Dead: Mike Booth avoided hand-placed scripts and let the AI Director place threats. It estimates each survivor's intensity and holds big threats back when that runs too high. Boss fights sit outside this tuning. [GameGene, from Booth's talk](https://gamegene.app/library/records/claims/6edb4751-ce2d-42a9-a6fe-cb1c7c1b3e7c)
- Dead Cells: kept the L4D Director idea and built its levels as waves of peaks and breathers. [GameGene](https://gamegene.app/library/records/claims/970c051b-61ff-4c1b-9c98-b1f437117ae3); joseki "Shape tension and release into waves" ([GameGene](https://gamegene.app/joseki/shape-tension-and-release-into-waves)).
- Applied here:
  - Wave sizes are 20, 32, 40 and 51 (were 26, 52, 71 and 90).
  - The 11 s breather shows a countdown, gives a field dressing (+3.5 HP/s) and readies a resupply.
  - Pods slow while you're hurt or have 8 or more enemies within 7 m. They come three times as fast when fewer than four are alive, so there's no dead air.
  - The extraction hold is 30 s.
- Bot playtest (bot never dodges, so it's harsher than a person): it now reaches wave 3–4 in about 2 minutes. Alien bolts did most of its damage. Trooper rounds went from 8 to 7, drone bolts from 10 to 8, and your own blasts only hurt you inside 70% of their radius.

**Grenades.** Helldivers (cook from the pin pull; held too long, it goes off in your hand), Counter-Strike-style bounce and roll, and Brawl Stars-style press-and-drag aiming on touch [general knowledge, unverified].
- Hold to aim: a dotted arc to the first bounce, then a blast ring (5 m) where it will settle. The ring turns red as the 2.4 s fuse burns.
- The preview runs the same physics as the throw. A tap still quick-throws at the auto-aim target.

**Buildings.** XCOM 2's cutaway and breaching were already in place (0.15.0). 0.16.0 adds doors that open for anyone, shrink in the cutaway and blow off. Door Kickers is the real-time reference for doors as moments [general knowledge; search: [Door Kickers](https://en.wikipedia.org/wiki/Door_Kickers)]. Next: a second storey with a drop-through floor.
