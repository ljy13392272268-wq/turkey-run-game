// hazards.js — the field: fences, puddles, oven fire, falling knives,
// pickups (corn, feather, pie) and hay/bush cover. All in world pixels.
import { LANES, PX_PER_M, pickLane, chance } from './util.js';
import { hurtTurkey } from './turkey.js';

export function createField(seed) {
  return { rng: null, seed, nextBeat: 1050, items: [], pickups: [], covers: [], nextCover: 1500 };
}

export function seedField(field, mulberry32) {
  field.rng = mulberry32(field.seed);
  // A hiding spot is guaranteed just AFTER each gate (620 / 1,420 m),
  // so hiding is a remedy for the next stretch, never a way to skip
  // the gate itself: a cover right at the 40 m warning point let the
  // turkey hide through the whole guard and still take the +200.
  field.covers.push({ kind: 'hay', x: 620 * PX_PER_M, lane: 1 });
  field.covers.push({ kind: 'hay', x: 1420 * PX_PER_M, lane: 1 });
  // A corn cluster is guaranteed in every stage, so no seed runs dry:
  // the default seed used to have zero corn in a whole run.
  const cornSpots = [[300, 0], [1000, 2], [1800, 1]];
  for (const [m, lane] of cornSpots) {
    for (let i = 0; i < 3; i++) field.pickups.push({ kind: 'corn', x: (m + i * 4.6) * PX_PER_M, lane, got: false });
  }
}

function camX(G) { return G.dist * PX_PER_M - G.turkey.x; }

export function updateField(G, dt, sound) {
  const F = G.field;
  const rng = F.rng;
  const cam = camX(G);
  const stage = G.dist < 600 ? 0 : G.dist < 1400 ? 1 : 2;
  // Spawn beats ahead of the camera. Each stage has its own rule, not
  // just a denser version of the last: the farm teaches fences and
  // puddles (no knives yet), the barn is the knife stage, the kitchen
  // is fire and oven doors that keep the turkey moving.
  // Columns: fence, puddle, fire, knife, corn cluster, feather/pie.
  const weights = [
    [0.35, 0.60, 0.60, 0.60, 0.85, 1.00],
    [0.20, 0.35, 0.35, 0.70, 0.85, 1.00],
    [0.25, 0.35, 0.65, 0.80, 0.90, 1.00],
  ][stage];
  while (F.nextBeat < cam + 1500) {
    const x = F.nextBeat;
    const r = rng();
    const lane = pickLane(rng);
    if (r < weights[0]) F.items.push({ kind: 'fence', x, lane, hit: false });
    else if (r < weights[1]) F.items.push({ kind: 'puddle', x, lane, hit: false });
    else if (r < weights[2]) F.items.push({ kind: 'fire', x, lane, hit: false });
    else if (r < weights[3]) F.items.push({ kind: 'knife', x, lane, y: -60, vy: 0, stuck: -1, landed: false, hit: false });
    else if (r < weights[4]) {
      for (let i = 0; i < 3; i++) F.pickups.push({ kind: 'corn', x: x + i * 55, lane, got: false });
    } else F.pickups.push({ kind: rng() < 0.6 ? 'feather' : 'pie', x, lane, got: false });
    const gap = 520 - stage * 70 + rng() * 240;
    F.nextBeat += Math.max(240, gap);
  }
  // Covers for hiding. None spawns in the 60 m before a gate, so the
  // only cover near a gate is the guaranteed one just past it.
  while (F.nextCover < cam + 1500) {
    const coverM = F.nextCover / PX_PER_M;
    if ((coverM > 540 && coverM < 600) || (coverM > 1340 && coverM < 1400)) {
      // Skip this one entirely; the next lands past the gate.
      F.nextCover += 900 + rng() * 700;
      continue;
    }
    F.covers.push({ kind: chance(rng, 0.5) ? 'hay' : 'bush', x: F.nextCover, lane: pickLane(rng) });
    F.nextCover += 900 + rng() * 700;
  }
  // Knives fall. A knife hangs above the lane (stuck = -1, no shadow)
  // until the turkey is within 24 m, then drops: at ~5,200 px/s^2 it
  // lands in 0.49-0.55 s and stays stuck 1.0 s as a spike. It used to
  // fall the moment it spawned 1,500 px ahead, so it was always gone
  // before the player arrived — the barn was the safest stage.
  for (const it of F.items) {
    if (it.kind !== 'knife') continue;
    if (it.landed) {
      it.stuck -= dt;
      if (it.stuck <= 0) it.stuck = -2;
    } else if (it.stuck === -1) {
      const tx = G.dist * PX_PER_M;
      if (it.x - tx <= 24 * PX_PER_M && it.x - tx >= 0) it.stuck = 0;
    } else {
      it.vy += 5200 * dt;
      it.y += it.vy * dt;
      const groundY = LANES[it.lane];
      if (it.y >= groundY) { it.y = groundY; it.stuck = 1.0; it.landed = true; sound.knife(); }
    }
  }
  // Cull what is far behind.
  const cut = cam - 300;
  F.items = F.items.filter((i) => i.x > cut && !(i.kind === 'knife' && i.stuck < -1));
  F.pickups = F.pickups.filter((p) => !p.got && p.x > cut);
  F.covers = F.covers.filter((c) => c.x > cut);
  // Screen x for every live thing (computed once per frame).
  for (const list of [F.items, F.pickups, F.covers]) for (const o of list) o.sx = o.x - cam;
}

export function collideField(G, sound) {
  const t = G.turkey;
  const msgs = [];
  const tx = G.dist * PX_PER_M;
  for (const it of G.field.items) {
    if (it.hit) continue;
    const dx = Math.abs(it.x - tx);
    if (it.kind === 'fence' || it.kind === 'fire') {
      if (dx < 42 && it.lane === t.lane && t.yOff < 26 && !t.hidden) {
        it.hit = true;
        hurtTurkey(G, sound, it.kind === 'fire' ? 'fire' : 'fence');
        msgs.push(it.kind === 'fire' ? 'Hot oven!' : 'Fence!');
      }
    } else if (it.kind === 'puddle') {
      if (dx < 46 && it.lane === t.lane && t.yOff < 10 && t.slowT <= 0) {
        it.hit = true; t.slowT = 1.2; sound.splash(); msgs.push('Splash!');
      }
    } else if (it.kind === 'knife') {
      if (it.y > LANES[it.lane] - 30 && dx < 40 && it.lane === t.lane && t.yOff < 26 && !t.hidden) {
        it.hit = true;
        hurtTurkey(G, sound, 'knife');
        msgs.push('Knife!');
      }
    }
  }
  for (const p of G.field.pickups) {
    if (p.got) continue;
    const dx = Math.abs(p.x - tx);
    const high = p.kind === 'feather';
    if (dx < 44 && p.lane === t.lane && !t.hidden && (high ? t.yOff > 36 : t.yOff < 70)) {
      p.got = true;
      if (p.kind === 'corn') { G.corn += 1; G.score += 10; sound.pickup(); }
      else if (p.kind === 'feather') { G.feathers += 1; G.score += 50; sound.feather(); }
      else { t.boostT = 3; sound.pie(); msgs.push('Pie boost!'); }
    }
  }
  return msgs;
}
