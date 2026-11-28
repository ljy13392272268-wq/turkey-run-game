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

## Files

- main.ts — copies game/ + screenshots/ to the output dir, writes dossier.json.
- serve.ts — dev-only static server for local playtesting.
- game/index.html, game/src/*.js — the game, split by job.
- vendor/makefun-game.ts — the kit file, unchanged.
- screenshots/ — the four 1280x800 cover shots.
