# Retarget Mixamo Clips Onto The Meshy Rifleman (0.16.0)

`assets/anim/hero_rifle.json` was made with these files. Run `rt.html` from a folder holding `hero.glb` (the Meshy rifleman), `fbx/<clip>.fbx` (Pro Rifle Pack, from `Game Assets/Mixamo/Major Invasion/Pro Rifle Pack`) and three r170 in `node_modules`, then evaluate `retarget.js` in the page (Playwright) and save the returned JSON.

How it works: the Meshy rig stands in an A-pose and the Mixamo rig in a T-pose, so the target skeleton is first posed to match the source's bone directions (bone to child, top-down). Each frame then copies world-space rotation deltas from rest (Mixamo `Spine/Spine1/Spine2` map to Meshy `Spine02/Spine01/Spine`). Hips keep their bob and sway, scaled to the hero's height, with travel removed (in place).
