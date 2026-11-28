// shots.js — the four deterministic screenshot states (?shot=title|play|kitchen|end).
// Each builds a frozen game state; the loop never advances time in shot mode.
import { LANES, PX_PER_M } from './util.js';

export function applyShot(G, name) {
  G.mode = 'shot';
  G.shotName = name;
  G.time = name === 'end' ? 2.0 : 1.2;
  G.banner = null;
  G.floats = [];
  // Fresh deterministic leaves for the shot.
  const rng = G.leafRng;
  G.leaves = [];
  for (let i = 0; i < 26; i++) {
    G.leaves.push({ x: rng() * 1400, y: rng() * 460, par: 0.2 + rng() * 0.6, drift: 8 + rng() * 14, fall: 14 + rng() * 22, rot: rng() * 6, spin: (rng() - 0.5) * 0.6 });
  }
  const t = G.turkey;
  t.lane = 1; t.x = 320; t.yOff = 0; t.vy = 0; t.onGround = true;
  t.hidden = false; t.invuln = 0; t.dashT = 0; t.dashCd = 0; t.boostT = 0; t.slowT = 0; t.runPhase = 3.1;
  G.farmer.stunT = 0; G.farmer.searchT = 0; G.farmer.guardT = 0;
  G.field.items = []; G.field.pickups = []; G.field.covers = [];
  const cam = () => G.dist * PX_PER_M - t.x;
  const place = (o) => { o.sx = o.x - cam(); return o; };
  if (name === 'title') {
    G.mode = 'title';
    G.dist = 0; G.score = 0; G.corn = 0; G.feathers = 0; G.lives = 4; G.stage = 0;
    // The title screen's key art pose, centre-bottom in lane 2: the
    // turkey large under the panel, the farmer behind it with his
    // cleaver, the oven glowing on the right. This is the pose the
    // player sees on load too. (The cover is the play shot, not this.)
    t.lane = 2; t.x = 560; t.runPhase = 1.2;
    G.farmer.wx = -180; G.farmer.mode = 'chase'; G.farmer.lane = 2; G.farmer.step = 0.4;
    G.gap = 26;
    return;
  }
  if (name === 'play') {
    // The 600 m gate moment: the farmer stands at the barn door, the
    // HUD shows the countdown, the barn arch is right behind him.
    // Score and pickups are inside what a real run reaches.
    G.dist = 590; G.stage = 0; G.score = 1280; G.corn = 5; G.feathers = 1; G.lives = 4; G.runTime = 34;
    t.yOff = 0; t.vy = 0; t.onGround = true; t.dashCd = 0.9;
    G.farmer.wx = 600 * PX_PER_M; G.farmer.mode = 'guard'; G.farmer.lane = 1; G.farmer.guardT = 2.1; G.farmer.step = 0.4;
    G.gap = -10;
    G.field.items = [
      place({ kind: 'fence', x: G.dist * PX_PER_M + 260, lane: 1, hit: false }),
      place({ kind: 'knife', x: G.dist * PX_PER_M + 200, lane: 2, y: LANES[2] - 150, vy: 500, stuck: 0, landed: false, hit: false }),
      place({ kind: 'puddle', x: G.dist * PX_PER_M + 520, lane: 0, hit: false }),
    ];
    for (let i = 0; i < 3; i++) G.field.pickups.push(place({ kind: 'corn', x: G.dist * PX_PER_M + 220 + i * 55, lane: 0, got: false }));
    G.field.covers = [place({ kind: 'bush', x: G.dist * PX_PER_M + 620, lane: 2 })];
    return;
  }
  if (name === 'kitchen') {
    // The kitchen chase: the turkey running, a fire ahead, a knife
    // falling, the farmer right behind with his cleaver raised.
    // Score and pickups are inside what a real run reaches.
    G.dist = 1782; G.stage = 2; G.score = 3764; G.corn = 10; G.feathers = 2; G.lives = 3; G.runTime = 96;
    t.hidden = false; t.hideT = 0; t.dashCd = 1.6;
    // The farmer 13 m behind, not 6: at 6 m he covers the turkey.
    G.farmer.wx = (G.dist - 13) * PX_PER_M; G.farmer.mode = 'chase'; G.farmer.lane = 1; G.farmer.step = 0.4;
    G.gap = 13;
    G.field.items = [
      place({ kind: 'fire', x: G.dist * PX_PER_M + 150, lane: 1, hit: false }),
      place({ kind: 'knife', x: G.dist * PX_PER_M + 200, lane: 0, y: LANES[0] - 90, vy: 700, stuck: 0, landed: false, hit: false }),
      place({ kind: 'knife', x: G.dist * PX_PER_M + 120, lane: 2, y: LANES[2], vy: 0, stuck: 0.6, landed: true, hit: false }),
      place({ kind: 'fence', x: G.dist * PX_PER_M + 640, lane: 2, hit: false }),
    ];
    G.field.pickups = [
      place({ kind: 'pie', x: G.dist * PX_PER_M + 240, lane: 2, got: false }),
      place({ kind: 'corn', x: G.dist * PX_PER_M + 380, lane: 2, got: false }),
    ];
    G.field.covers = [place({ kind: 'hay', x: G.dist * PX_PER_M + 760, lane: 0 })];
    return;
  }
  // end: escaped at the forest gate. Score and pickups are inside what
  // a real run reaches (4,740, LEGENDARY at the 4,600 line), the HUD
  // is hidden, and the forest gate and the turkey sit left of the panel
  // (turkey x=120, so the gate label clears the panel's left edge).
  G.dist = 2200; G.stage = 2; G.score = 4740; G.corn = 14; G.feathers = 4; G.lives = 4; G.runTime = 132;
  G.mode = 'escaped';
  G.best = 4740; G.newBest = true;
  t.x = 120;
  G.farmer.wx = G.dist * PX_PER_M - 118 * PX_PER_M; G.farmer.mode = 'patrol';
  G.gap = 118;
  G.field.covers = [place({ kind: 'bush', x: G.dist * PX_PER_M - 120, lane: 2 })];
}
