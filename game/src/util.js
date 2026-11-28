// util.js — constants, a seeded rng, and the small helpers every module shares.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PX_PER_M = 12; // world pixels per metre of run
export const FINISH_M = 2200;
export const LANES = [552, 640, 728]; // y of the three running lanes
export const TURKEY_MIN_X = 170;
export const TURKEY_MAX_X = 660;
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 600 },
  { name: 'BARN', from: 600, to: 1400 },
  { name: 'THE KITCHEN', from: 1400, to: 2200 },
];
export function stageAt(d) {
  for (let i = 0; i < STAGES.length; i++) if (d < STAGES[i].to) return i;
  return STAGES.length - 1;
}
export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function chance(rng, p) { return rng() < p; }
export function pickLane(rng) { return Math.floor(rng() * 3); }
export function fmt(n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

// A haystack or bush the turkey can hide in: same lane, within 85 px.
// Lives here (not in turkey.js) so the HUD can ask without reaching
// into the player's module.
export function nearCover(G) {
  const t = G.turkey;
  for (const c of G.field.covers) {
    if (c.lane === t.lane && Math.abs(c.sx - t.x) < 85) return c;
  }
  return null;
}
