# Turkey Run — rewrite notes (Muse, own session)

A fresh implementation of "Turkey Run: Thanksgiving Escape", written by Muse
in its own session for the turkey-run-game-01 bounty. The game design follows
the round-1 brief (three stages, farmer AI, hide, dash, HUD, four shot
states); every line of code here is new.

## What it is

- 2D canvas side-view runner, 1280x800, no network, no files besides game/.
- The turkey runs 2,200 m: FARMYARD (0-600) -> BARN (600-1400) -> THE
  KITCHEN (1400-2200), then the forest gate. 4 lives.
- Farmer AI: patrol -> chase -> search (when the turkey hides) -> guard
  (he stands at each stage gate for 3.0 s). He catches the turkey under 1.1 m.
- Hazards: fences, puddles, oven fire (kitchen), falling carving knives.
- Pickups: corn +10, golden feather +50, pie = 3 s speed boost.
- Hide in a haystack or bush (S near cover) to break the farmer's line of sight.
- Controls: arrow keys move and pace, Space jump, Shift dash, S hide,
  P pause, M mute, R restart, Q back to title.
- Sound: all synthesized with WebAudio, no audio files.
- Shots: ?shot=title|play|kitchen|end&seed=1 gives the four fixed states.

## Improvement round (2026-11-28, after Doubao's review-only round)

Doubao reviewed the pushed code (no code written by Doubao) and found the
gate made normal play impossible. Fixes, all written by Muse in this session:

- Gate rework: the farmer now blocks one lane for a real 3.0 s, standing
  12 m ahead of the turkey; the timer runs on real time and he drops back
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

## Round 2 (2026-11-29, after Doubao's second review-only round)

Junyan said "全改" — all 14 items. Fixes, all written by Muse in this session:

P0 — first impression and screenshots
- The ground is one solid base from the first lane to the bottom of the
  canvas, so the three 20 px unpainted strips (and the 38 px bottom strip)
  are gone; render() also clears the whole frame first, so the title's
  oven glow can no longer survive into the game.
- Caught / escaped show only the end panel — the HUD is hidden there, so
  no "FARMER 118 m BACK" argues with "ESCAPED!".
- The title screen is the real first screen now: the cover pose is the
  pose the player sees on load (turkey centre-bottom in lane 2, farmer
  behind it), and the hero sprites are 1.55x on the title.
- Page shell: the status line is a screen-reader-only aria-live (no more
  visible "Running: … 1 lives."), a data: favicon kills the 404, and the
  canvas is capped to the viewport height so a 1366x768 laptop still shows
  the third lane and RUN AGAIN.

P1 — fairness and feel
- The gate is visible from 40 m out: the farmer runs to the door and
  stands guard for 3.0 s (lane fixed when the guard starts), the blocked
  lane gets a red X on the ground, and the HUD shows the countdown
  ("BLOCKED! 2.1s — DASH OR SWITCH!"). On guard he stands with both
  arms raised and the cleaver up — the visual answer to jumping over him.
- Hiding is safe now: if the farmer is within 5 m when a hide runs out,
  it auto-extends 0.5 s (up to four times, until he walks past), and
  emerging always gives a 0.6 s grace window plus a "He walked past" hint.
- The chase stays a chase: the farmer runs at 23 m/s (a full sprint),
  and if the gap grows past 30 m he runs harder (up to 33 m/s), so he
  never dies off-screen. Compensation: 4 lives instead of 3.
- Keys: M is mute everywhere (Q goes back to the title), R restarts in
  play too, WASD movement is gone (it was half-mapped — W up, S hide,
  A/D pace, no down), and a dash leaves two fading ghost copies plus a
  stronger wind sound.

P2 — depth, replay, shots, structure
- A clean pass pays: crossing a gate after the guard gave up, without
  dashing or switching lanes during the guard, is +200 (tracked by a
  bonus counter, so the score formula keeps it).
- Every run is a new course: the seed is random unless ?seed= is fixed
  (tests and screenshots), shown as "COURSE n" on the title; a corn
  cluster is guaranteed in every stage; the rank lines are reachable
  (LEGENDARY 4,600, MASTER 4,300, CLEVER 3,800); the progress bar has a
  gold tick for the best run's distance (best distance persists).
- Each stage has its own spawn rule (farm teaches fences/puddles, no
  knives; barn is the knife stage; kitchen is fire and oven doors).
  A knife lands once, stays a ground spike for 0.6 s, then is gone —
  it used to re-land every 1.1 s and never disappear. The forest shows
  logs, stumps and campfires, not kitchen cabinets and potted plants.
- Four shots re-shot: 01 is the real title screen with the hero pair
  and the mute button inside the panel; 02 is the 600 m gate moment
  (farmer at the barn door, BLOCKED countdown); 03 is the kitchen chase
  (fire ahead, knife falling, farmer right behind); 04 is the escape
  with a 0.4 dim, no HUD, the forest gate and the turkey left of the
  panel. All four use scores and pickup counts a real run can reach.
- Structure: nearCover moved to util.js, the hide-to-search transition
  lives in farmer.js (onTurkeyHidden), and the farmer's stage math goes
  through stageAt — no more floor(dist/700).

- main.ts — copies game/ + screenshots/ to the output dir, writes dossier.json.
- serve.ts — dev-only static server for local playtesting.
- game/index.html, game/src/*.js — the game, split by job.
- vendor/makefun-game.ts — the kit file, unchanged.
- screenshots/ — the four 1280x800 cover shots.
