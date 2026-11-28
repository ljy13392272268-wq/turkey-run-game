// farmer.js — the hunter. Patrol, chase, search, guard, stunned.
// Positions are world pixels; the turkey's world x is G.dist * PX_PER_M.
import { PX_PER_M, LANES } from './util.js';

export function createFarmer() {
  return { wx: -360, mode: 'patrol', lane: 1, laneT: 0, lastSeen: 0, searchT: 0, stunT: 0, guardT: 0, step: 0, approachTarget: 0 };
}

export function updateFarmer(G, dt, sound) {
  const f = G.farmer;
  const turkeyWx = G.dist * PX_PER_M;
  const gap = (turkeyWx - f.wx) / PX_PER_M;
  f.step += dt;
  if (f.stunT > 0) { f.stunT -= dt; return gap; }
  if (f.mode === 'patrol') {
    // Hurrying to find the turkey; once close, the chase starts.
    // Before the first gate he jogs slower than the turkey's cruise,
    // so the first real catch waits until past 600 m.
    const patrolM = G.dist < 600 ? 14 : 17;
    f.wx += patrolM * PX_PER_M * dt;
    f.lane = 1;
    if (gap < 26 && !G.turkey.hidden) { f.mode = 'chase'; f.laneT = 0; sound.alarm(); }
  } else if (f.mode === 'chase') {
    // As fast as a full sprint (23 m/s), so at full sprint the gap holds
    // steady and any slowdown — water, a fence, hesitating — lets him
    // close in. If the gap somehow grows past 30 m he runs harder, up
    // to a cap, so the chase never dies off-screen. If he ever gets
    // AHEAD of the turkey (gap < 0, e.g. after a hide), he slows to a
    // roadblock instead of running away forever: the turkey must pass
    // him by switching lanes, and then he chases again.
    let spM = 23;
    if (gap > 30) spM += Math.min(10, (gap - 30) * 0.2);
    spM = Math.min(spM, 33);
    if (gap < -1.5) spM = Math.min(spM, 8);
    f.wx += spM * PX_PER_M * dt;
    // He runs in a lane and drifts toward the turkey's lane, so changing
    // lanes buys time but he follows after about a second.
    f.laneT -= dt;
    if (f.laneT <= 0) {
      if (f.lane < G.turkey.lane) f.lane += 1;
      else if (f.lane > G.turkey.lane) f.lane -= 1;
      f.laneT = 1.2;
    }
    if (G.turkey.hidden) { f.mode = 'search'; f.searchT = 2.6; }
    else if (gap > 55) f.mode = 'patrol';
  } else if (f.mode === 'search') {
    const target = f.lastSeen;
    const d = target - f.wx;
    if (Math.abs(d) > 20) f.wx += Math.sign(d) * 60 * dt;
    else {
      f.searchT -= dt;
      if (f.searchT <= 0) f.mode = G.turkey.hidden ? 'patrol' : 'chase';
    }
  } else if (f.mode === 'approach') {
    // Runs in from off-screen right at 40 m/s and stops at the gate —
    // no teleport pop. The guard's 3.0 s starts when he arrives.
    f.wx -= 40 * PX_PER_M * dt;
    if (f.wx <= f.approachTarget) {
      f.wx = f.approachTarget;
      f.mode = 'guard'; f.guardT = 3.0;
    }
  } else if (f.mode === 'guard') {
    // A gate event, with a start and an end: he stands at the gate in
    // the turkey's lane, the clock runs on real time, and after 3.0 s
    // he drops back behind the turkey and the chase resumes. Dashing
    // through him or switching lanes gets past; waiting him out (slow
    // down so the 3.0 s expires before reaching him) passes clean.
    f.guardT -= dt;
    if (f.guardT <= 0) {
      f.mode = 'exit';
      // The turkey waited the guard out: give it 1.5 s of grace while
      // the farmer wheels away, or the chase resumes 2 m behind a
      // slow-walking turkey and catches it before the gate — the clean
      // pass would cost the life it is meant to save.
      G.turkey.invuln = Math.max(G.turkey.invuln, 1.5);
    }
  } else if (f.mode === 'exit') {
    // Wheels around and runs back behind the turkey at 35 m/s instead
    // of teleporting there — the chase resumes once he is 2 m behind.
    // (The catch is suppressed in this mode, so running through the
    // turkey's spot on the way back cannot catch it.)
    f.wx -= 35 * PX_PER_M * dt;
    if (gap > 2) { f.mode = 'chase'; f.laneT = 0; }
  }
  return (turkeyWx - f.wx) / PX_PER_M;
}

// The turkey hid: the farmer walks to where he last saw it and searches.
// Called from the player's hide logic; the farmer owns this transition.
// Hiding while he guards the gate does NOT cancel the guard — the
// turkey can wait him out, but it cannot make him walk away.
export function onTurkeyHidden(G) {
  const f = G.farmer;
  if (f.mode === 'guard' || f.mode === 'approach') return;
  f.lastSeen = G.dist * PX_PER_M;
  f.mode = 'search'; f.searchT = 2.6;
}

// A gate event: he runs in from off-screen right and stands guard in
// the turkey's lane, visible from 40 m out so the player has ~1.7 s
// to read it. The lane is fixed when the guard starts — switching
// lanes before the gate leaves it open.
export function sendFarmerToGate(G, gateM) {
  const f = G.farmer;
  // If he was on screen, he vanishes to run in from off-screen right:
  // leave a 0.2 s dust puff where he stood, so the jump reads as a
  // shortcut instead of a pop.
  if (f.sx !== undefined && Math.abs(f.sx - 320) < 500) {
    G.dust.push({ x: f.sx, y: LANES[f.lane] + 6, life: 0.2, max: 0.2 });
  }
  f.mode = 'approach';
  f.lane = G.turkey.lane;
  f.approachTarget = gateM * PX_PER_M;
  // 55 m past the gate: off-screen right at the 40 m warning point,
  // so the run-in is visible and he arrives before the turkey does.
  f.wx = (gateM + 55) * PX_PER_M;
}

export function farmerScreenX(G) {
  const cam = G.dist * PX_PER_M - G.turkey.x;
  return G.farmer.wx - cam;
}
