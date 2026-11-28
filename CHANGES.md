# Turkey Run — changelog

## What it is

- 2D canvas side-view runner, 1280x800, no network, no files besides game/.
- The turkey runs 2,200 m: FARMYARD (0-600) -> BARN (600-1400) -> THE
  KITCHEN (1400-2200), then the forest gate. 4 lives.
- Farmer AI: patrol -> chase -> search (when the turkey hides) -> guard
  (he runs in and stands at each stage gate for 3.0 s). He catches the
  turkey under 1.1 m, only from behind in the same lane.
- Hazards: fences, puddles, oven fire, falling carving knives (a knife
  hangs until the turkey is within 24 m, then drops and stays stuck 1.0 s).
- Pickups: corn +10, golden feather +50, pie = 3 s speed boost.
- Hide in a haystack or bush (S near cover) to break the farmer's line of
  sight; a cover is guaranteed just past each gate (620 m, 1,420 m).
- Controls: Arrow keys / WASD (W lane up, A/D pace), Space jump, Shift
  dash (ramps to full speed in 0.15 s), S hide, P pause, M mute,
  R restart, Q back to title.
- Sound: all synthesized with WebAudio, no audio files.
- Shots: ?shot=title|play|kitchen|end&seed=1 gives the four fixed states;
  screenshots/ holds the four 1280x800 cover shots (cover, title,
  kitchen, escape).

## Round 3 changes

- Cover is the mid-chase gate shot, not the title screen.
- Knives are a real threat: they hang until the turkey is within 24 m,
  fall in ~0.5 s and stay stuck 1.0 s, so the barn is the knife stage.
- The chase cannot invert: a farmer ahead of the turkey slows to a
  roadblock instead of running away forever.
- Gates cannot be skipped by hiding: hiding during a guard neither
  cancels it nor earns the +200 clean pass, and no cover spawns in the
  60 m before a gate.
- The farmer runs in to a gate from off-screen and wheels back behind
  the turkey when the guard ends, instead of teleporting.
- Screenshots are full-bleed 1280x800 canvas exports, no page border.
- Kitchen reads as a kitchen: countertop edge, tile floor, oven with a
  door frame, handle, knobs and feet. The farmyard has a fence line, a
  barn silhouette and haystacks. The turkey reads as a bird, not a nest.
- WASD is back (W lane up, A/D pace); the title shows the brief's story
  line; the title shows a fresh random COURSE on every load.
- Being caught flashes CAUGHT! in the middle of the screen for 2.0 s
  with 0.5 s of slow motion.

## Round 4 changes

- The title is always the farm sunset: quitting from the kitchen or the
  forest resets the world (distance, stage, field, floats) instead of
  leaving the old background and props under the panel.
- Music no longer bursts after a pause or mute: the scheduler jumps to
  the current beat when it has fallen more than 0.5 s behind.
- A hidden turkey cannot change lanes — the eyes used to drift out of
  the cover into the next lane.
- The kitchen scrolls now: wall tiles at 0.25x, floor seams and tints
  at 0.5x. The menu board and hanging pots stay fixed.
- The guard's cleaver meets his hand: the blade's lowest point is now
  y-76, the handle's top edge, closing the 8 px gap.
- The +200 clean pass is reachable: the gate triggers 60 m out, so
  slow-walking (5.14 s) outlasts the guard (4.375 s) while full speed
  (2.62 s) does not. Slow down, no dash, no lane change, no hiding.
  The guard's exit grants 1.5 s of grace, or the chase would resume
  2 m behind a slow turkey and catch it before the gate.
- The end screen restarts on Space as well as R; the title key card
  reads "SHIFT dash" (a dash is a 0.35 s press, not a hold).
- Dead code removed: four unused imports and two unused functions
  (lerp, sting).
- main.ts clears the old game/ and screenshots/ from the output dir
  before copying, so a stale shot can never push the count over 4.
- The forest hide draws a fallen log, not a kitchen cabinet (the
  distance check comes first). A farmer who jumps to a gate from on
  screen leaves a 0.2 s dust puff where he stood.
- Screenshots: the kitchen's stuck knife moved to lane 2, off the oven.

## Round 5 changes

- The farm sun sits lower (y 165, not 110), so the top-right HUD
  panel no longer cuts a corner out of it on the cover and title shots.
- The kitchen pots hang lower (rope to y 150, pot centre y 176), so
  they clear the top-left HUD panel instead of bleeding through it
  as dark circles over the score.
- The gate banner now tells the player the third option: slow down
  and wait the guard out for +200, instead of only "dash or switch".
- A stuck knife reads the right way up: the tip lands on the ground
  and the handle sits above the wide end of the blade, not below it.
- Not changed: the hide overlap (the farmer can hover 1.5 m ahead of
  a hidden turkey and cover it). Fixing it would move the chase
  balance, so it stays for a later round.

## Round 6 changes

- Hiding draws the cover the turkey actually hid in: startHide records
  the cover's kind, and the hidden drawing reuses the same shape the
  scenery draws for it (green bush, potted herb, stump, haystack,
  cabinet, mossy log), with the eyes peeking over its top edge. A bush
  no longer turns into a yellow haystack while the real bush scrolls
  past beside it.
- While hidden, the real cover the turkey is crouched in is skipped in
  the scenery pass, so there is only one of it on screen.
- The hide-end banner no longer claims the farmer "walked past" when
  he is 15 m behind the turkey: it now reads "He lost you — run!".
- Not changed: the hide overlap (see round 5). The sixth-round review
  also judged it not worth fixing (0.2-1.0 s, visual only).

## Files

- main.ts — copies game/ + screenshots/ to the output dir, writes dossier.json.
- serve.ts — dev-only static server for local playtesting.
- game/index.html, game/src/*.js — the game, split by job.
- vendor/makefun-game.ts — the kit file, unchanged.
- screenshots/ — the four 1280x800 cover shots.
