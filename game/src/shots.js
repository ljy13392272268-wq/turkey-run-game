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
  G.farmer.stunT = 0; G.farmer.searchT = 0; G.farmer.cornerT = 0;
  G.field.items = []; G.field.pickups = []; G.field.covers = [];
  const cam = () => G.dist * PX_PER_M - t.x;
  const place = (o) => { o.sx = o.x - cam(); return o; };
  if (name === 'title') {
    G.mode = 'title';
    G.dist = 0; G.score = 0; G.corn = 0; G.feathers = 0; G.lives = 3; G.stage = 0;
    // The turkey and the farmer pose in the bottom band (lane 2) under the
    // title panel, with the oven glowing on the right.
    t.lane = 2; t.x = 330; t.runPhase = 1.2;
    G.farmer.wx = -160; G.farmer.mode = 'chase'; G.farmer.lane = 2; G.farmer.step = 0.4;
    G.gap = 26;
    return;
  }
  if (name === 'play') {
    G.dist = 312; G.stage = 0; G.score = 834; G.corn = 16; G.feathers = 1; G.lives = 3; G.runTime = 19;
    t.yOff = 46; t.vy = -320; t.onGround = false; t.dashCd = 0.9;
    G.farmer.wx = G.dist * PX_PER_M - 14 * PX_PER_M; G.farmer.mode = 'chase';
    G.gap = 14;
    G.field.items = [
      place({ kind: 'fence', x: G.dist * PX_PER_M + 130, lane: 1, hit: false }),
      place({ kind: 'knife', x: G.dist * PX_PER_M + 330, lane: 2, y: LANES[2] - 150, vy: 500, stuck: 0, hit: false }),
      place({ kind: 'puddle', x: G.dist * PX_PER_M + 520, lane: 0, hit: false }),
    ];
    for (let i = 0; i < 3; i++) G.field.pickups.push(place({ kind: 'corn', x: G.dist * PX_PER_M + 220 + i * 55, lane: 0, got: false }));
    G.field.covers = [place({ kind: 'bush', x: G.dist * PX_PER_M + 620, lane: 2 })];
    return;
  }
  if (name === 'kitchen') {
    // The kitchen shot now shows the hiding moment: the turkey tucked
    // behind a cabinet with only its eyes out, the farmer searching,
    // an oven fire ahead and a knife falling.
    G.dist = 1782; G.stage = 2; G.score = 4004; G.corn = 34; G.feathers = 2; G.lives = 2; G.runTime = 96;
    t.hidden = true; t.hideT = 3.0; t.dashCd = 1.6;
    G.farmer.wx = G.dist * PX_PER_M - 9 * PX_PER_M; G.farmer.mode = 'search'; G.farmer.lane = 1;
    G.gap = 9;
    G.field.items = [
      place({ kind: 'fire', x: G.dist * PX_PER_M + 150, lane: 1, hit: false }),
      place({ kind: 'knife', x: G.dist * PX_PER_M + 300, lane: 0, y: LANES[0] - 90, vy: 700, stuck: 0, hit: false }),
      place({ kind: 'knife', x: G.dist * PX_PER_M + 470, lane: 1, y: LANES[1], vy: 0, stuck: 0.6, hit: false }),
      place({ kind: 'fence', x: G.dist * PX_PER_M + 640, lane: 2, hit: false }),
    ];
    G.field.pickups = [
      place({ kind: 'pie', x: G.dist * PX_PER_M + 240, lane: 2, got: false }),
      place({ kind: 'corn', x: G.dist * PX_PER_M + 380, lane: 2, got: false }),
    ];
    G.field.covers = [place({ kind: 'hay', x: G.dist * PX_PER_M + 760, lane: 0 })];
    return;
  }
  // end: escaped at the forest gate.
  G.dist = 2200; G.stage = 2; G.score = 5170; G.corn = 57; G.feathers = 4; G.lives = 3; G.runTime = 132;
  G.mode = 'escaped';
  G.best = 5170; G.newBest = true;
  G.farmer.wx = G.dist * PX_PER_M - 118 * PX_PER_M; G.farmer.mode = 'patrol';
  G.gap = 118;
  G.field.covers = [place({ kind: 'bush', x: G.dist * PX_PER_M + 120, lane: 2 })];
}
