# Major Invasion: Rebuild Design (0.13.0, Dec 12, 2026)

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
