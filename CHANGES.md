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

## Files

- main.ts — copies game/ + screenshots/ to the output dir, writes dossier.json.
- serve.ts — dev-only static server for local playtesting.
- game/index.html, game/src/*.js — the game, split by job.
- vendor/makefun-game.ts — the kit file, unchanged.
- screenshots/ — the four 1280x800 cover shots.
