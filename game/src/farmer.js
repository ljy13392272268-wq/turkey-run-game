// farmer.js — the hunter. Patrol, chase, search, guard, stunned.
// Positions are world pixels; the turkey's world x is G.dist * PX_PER_M.
import { PX_PER_M, STAGES } from './util.js';

export function createFarmer() {
  return { wx: -360, mode: 'patrol', lane: 1, laneT: 0, lastSeen: 0, searchT: 0, stunT: 0, guardT: 0, step: 0 };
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
    // to a cap, so the chase never dies off-screen.
    let spM = 23;
    if (gap > 30) spM += Math.min(10, (gap - 30) * 0.2);
    spM = Math.min(spM, 33);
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
  } else if (f.mode === 'guard') {
    // A gate event, with a start and an end: he stands at the gate in
    // the turkey's lane, the clock runs on real time, and after 3.0 s
    // he drops back behind the turkey and the chase resumes. Dashing
    // through him or switching lanes gets past; waiting him out (slow
    // down so the 3.0 s expires before reaching him) passes clean.
    f.guardT -= dt;
    if (f.guardT <= 0) {
      f.wx = turkeyWx - 30 * PX_PER_M;
      f.mode = 'chase'; f.laneT = 0;
    }
  }
  return (turkeyWx - f.wx) / PX_PER_M;
}

// The turkey hid: the farmer walks to where he last saw it and searches.
// Called from the player's hide logic; the farmer owns this transition.
export function onTurkeyHidden(G) {
  const f = G.farmer;
  f.lastSeen = G.dist * PX_PER_M;
  f.mode = 'search'; f.searchT = 2.6;
}

// A gate event: he runs to the gate and stands in the turkey's lane,
// visible from 40 m out so the player has ~1.7 s to read it. The lane
// is fixed when the guard starts — switching lanes before the gate
// leaves it open.
export function sendFarmerToGate(G, gateM) {
  const f = G.farmer;
  f.mode = 'guard';
  f.lane = G.turkey.lane;
  f.wx = gateM * PX_PER_M;
  f.guardT = 3.0;
}

export function farmerScreenX(G) {
  const cam = G.dist * PX_PER_M - G.turkey.x;
  return G.farmer.wx - cam;
}
