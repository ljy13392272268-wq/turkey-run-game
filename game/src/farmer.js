// farmer.js — the hunter. Patrol, chase, search, corner, stunned.
// Positions are world pixels; the turkey's world x is G.dist * PX_PER_M.
import { PX_PER_M, STAGES } from './util.js';

export function createFarmer() {
  return { wx: -360, mode: 'patrol', lane: 1, laneT: 0, lastSeen: 0, searchT: 0, stunT: 0, cornerT: 0, step: 0 };
}

export function updateFarmer(G, dt, sound) {
  const f = G.farmer;
  const turkeyWx = G.dist * PX_PER_M;
  const gap = (turkeyWx - f.wx) / PX_PER_M;
  f.step += dt;
  if (f.stunT > 0) { f.stunT -= dt; return gap; }
  const stage = Math.min(2, Math.floor(G.dist / 700));
  if (f.mode === 'patrol') {
    // Hurrying to find the turkey; once close, the chase starts.
    // Before the first gate he jogs slower than the turkey's cruise,
    // so the first real catch waits until past 600 m.
    const patrolM = G.dist < 600 ? 14 : 17;
    f.wx += patrolM * PX_PER_M * dt;
    f.lane = 1;
    if (gap < 26 && !G.turkey.hidden) { f.mode = 'chase'; f.laneT = 0; sound.alarm(); }
  } else if (f.mode === 'chase') {
    // A little faster than the turkey's base pace, slower than a full sprint,
    // and quicker in later stages. A long gap makes him run harder, up to a cap.
    let spM = 18 + stage * 0.8;
    if (gap > 40) spM += (gap - 40) * 0.12;
    spM = Math.min(spM, 21);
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
  } else if (f.mode === 'corner') {
    // A gate event, with a start and an end: he stands in the turkey's lane
    // 25 m ahead, the clock runs on real time, and after 3.0 s he drops
    // back behind the turkey and the chase resumes. Dashing through him
    // or switching lanes gets past; standing in his lane does not.
    f.cornerT -= dt;
    if (f.cornerT <= 0) {
      f.wx = turkeyWx - 30 * PX_PER_M;
      f.mode = 'chase'; f.laneT = 0;
    }
  }
  return (turkeyWx - f.wx) / PX_PER_M;
}

export function sendFarmerToGate(G) {
  const f = G.farmer;
  const turkeyWx = G.dist * PX_PER_M;
  f.mode = 'corner';
  f.lane = G.turkey.lane;
  // 12 m ahead: one well-timed dash covers it, and the other two lanes
  // are open, so the gate is a choice, not a wall.
  f.wx = turkeyWx + 12 * PX_PER_M;
  f.cornerT = 3.0;
}

export function farmerScreenX(G) {
  const cam = G.dist * PX_PER_M - G.turkey.x;
  return G.farmer.wx - cam;
}
