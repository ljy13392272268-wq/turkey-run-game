// farmer.js — the hunter. Patrol, chase, search, corner, stunned.
// Positions are world pixels; the turkey's world x is G.dist * PX_PER_M.
import { PX_PER_M, STAGES } from './util.js';

export function createFarmer() {
  return { wx: -260, mode: 'patrol', lastSeen: 0, searchT: 0, stunT: 0, cornerT: 0, step: 0 };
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
    f.wx += 17 * PX_PER_M * dt;
    if (gap < 26 && !G.turkey.hidden) { f.mode = 'chase'; sound.alarm(); }
  } else if (f.mode === 'chase') {
    // A little faster than the turkey's base pace, slower than a full sprint,
    // and quicker in later stages. A long gap makes him run harder, up to a cap.
    let spM = 18 + stage * 0.8;
    if (gap > 40) spM += (gap - 40) * 0.12;
    spM = Math.min(spM, 21);
    f.wx += spM * PX_PER_M * dt;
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
    // Sprint ahead to block the gate, then hold the line.
    const target = turkeyWx + 250;
    const d = target - f.wx;
    if (Math.abs(d) > 24) f.wx += Math.sign(d) * 26 * PX_PER_M * dt;
    else {
      f.cornerT -= dt;
      if (f.cornerT <= 0 || turkeyWx > f.wx + 80) f.mode = 'chase';
    }
  }
  return (turkeyWx - f.wx) / PX_PER_M;
}

export function sendFarmerToGate(G) {
  const f = G.farmer;
  f.mode = 'corner';
  f.cornerT = 6.0;
}

export function farmerScreenX(G) {
  const cam = G.dist * PX_PER_M - G.turkey.x;
  return G.farmer.wx - cam;
}
