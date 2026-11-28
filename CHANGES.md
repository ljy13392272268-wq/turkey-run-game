# Turkey Run — rewrite notes (Muse, own session)

A fresh implementation of "Turkey Run: Thanksgiving Escape", written by Muse
in its own session for the turkey-run-game-01 bounty. The game design follows
the round-1 brief (three stages, farmer AI, hide, dash, HUD, four shot
states); every line of code here is new.

## What it is

- 2D canvas side-view runner, 1280x800, no network, no files besides game/.
- The turkey runs 2,200 m: FARMYARD (0-600) -> BARN (600-1400) -> THE
  KITCHEN (1400-2200), then the forest gate. 3 lives.
- Farmer AI: patrol -> chase -> search (when the turkey hides) -> corner
  (he runs ahead to block each stage gate). He catches the turkey under 1.1 m.
- Hazards: fences, puddles, oven fire (kitchen), falling carving knives.
- Pickups: corn +10, golden feather +50, pie = 3 s speed boost.
- Hide in a haystack or bush (S near cover) to break the farmer's line of sight.
- Controls: arrows/WASD move and pace, Space jump, Shift dash, S hide,
  P pause, M mute, R restart.
- Sound: all synthesized with WebAudio, no audio files.
- Shots: ?shot=title|play|kitchen|end&seed=1 gives the four fixed states.

## Improvement round (2026-11-28, after Doubao's review-only round)

Doubao reviewed the pushed code (no code written by Doubao) and found the
gate made normal play impossible. Fixes, all written by Muse in this session:

- Gate rework: the farmer now blocks one lane for a real 3.0 s, standing
  25 m ahead of the turkey; the timer runs on real time and he drops back
  after it. A catch needs him behind the turkey (0-1.1 m) in the same lane,
  so dashing through him (DASH PAST) and switching lanes both work.
- Farmer runs in a lane and drifts toward the turkey's lane in a chase.
- Hide is S only (Down no longer hides by accident); a cover is guaranteed
  near each gate (560 m, 1,360 m); an "S — HIDE" prompt shows in reach.
- HUD: opaque backings, outlined progress label, farmer badge on its own
  line in cream telling the truth (AHEAD/BEHIND/SEARCHING/BLOCKED).
- Kitchen reads as a kitchen: fence is an oven door, fire is an oven with
  a glowing mouth, hay is a cabinet, bush is a potted plant; the menu board
  moved down clear of the HUD. Barn has hay bales, a pitchfork and a rope.
- Turkey has a warm rim light; the forest is deep pine with golden light
  and starts at 2,100 m. The title screen is key art (turkey, farmer,
  glowing oven) with a solid panel.
- End screen: cause-specific line (farmer/knife/oven/fence), BEST/NEW BEST,
  three-part score and a display-only rank; best score persists in
  localStorage. Pause has RESTART/QUIT; M mutes; opening banner says
  "HOLD → TO SPRINT" and the farmer jogs slower before 600 m.
- Sound: a two-bar plucky loop plus a heartbeat when the farmer closes in.
- Kitchen shot re-shot as the hiding moment (eyes over a cabinet, farmer
  searching, oven fire, falling knife).

- main.ts — copies game/ + screenshots/ to the output dir, writes dossier.json.
- serve.ts — dev-only static server for local playtesting.
- game/index.html, game/src/*.js — the game, split by job.
- vendor/makefun-game.ts — the kit file, unchanged.
- screenshots/ — the four 1280x800 cover shots.
