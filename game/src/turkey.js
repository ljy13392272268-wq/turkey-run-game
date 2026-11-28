// turkey.js — the player. Three lanes, pace control, jump, dash, hide.
import { LANES, TURKEY_MIN_X, TURKEY_MAX_X, clamp } from './util.js';

export function createTurkey() {
  return {
    lane: 1, x: 300, yOff: 0, vy: 0, onGround: true,
    hidden: false, hideT: 0, invuln: 0, dashT: 0, dashCd: 0,
    boostT: 0, slowT: 0, stepT: 0, blink: 0, runPhase: 0,
  };
}

// Returns the world scroll speed (px/s) for this frame.
export function updateTurkey(G, dt, input, sound) {
  const t = G.turkey;
  t.invuln = Math.max(0, t.invuln - dt);
  t.dashCd = Math.max(0, t.dashCd - dt);
  t.boostT = Math.max(0, t.boostT - dt);
  t.slowT = Math.max(0, t.slowT - dt);
  t.blink = Math.max(0, t.blink - dt);

  // Lane changes. Down only changes lane now: hiding is S alone, so
  // pressing down by a bush no longer sucks the turkey into hiding.
  if (input.pressed('ArrowUp', 'w')) { t.lane = Math.max(0, t.lane - 1); sound.click(); }
  if (input.pressed('ArrowDown')) { t.lane = Math.min(2, t.lane + 1); sound.click(); }
  if (input.pressed('s')) {
    const cover = nearCover(G);
    if (cover && !t.hidden) startHide(G, sound);
  }
  // Jump.
  if (input.pressed(' ') && t.onGround && !t.hidden) {
    t.vy = -860; t.onGround = false; sound.jump();
  }
  if (!t.onGround) {
    t.vy += 2500 * dt;
    t.yOff -= t.vy * dt;
    if (t.yOff <= 0) { t.yOff = 0; t.vy = 0; t.onGround = true; sound.land(); }
  }
  // Dash.
  if (input.pressed('Shift') && t.dashCd <= 0 && !t.hidden) {
    t.dashT = 0.35; t.dashCd = 2.2; sound.dash();
  }
  t.dashT = Math.max(0, t.dashT - dt);
  // Hide countdown.
  if (t.hidden) {
    t.hideT -= dt;
    if (t.hideT <= 0 || input.pressed('ArrowLeft', 'ArrowRight', 'a', 'd', ' ')) endHide(G);
  }
  // Pace keys move the turkey's screen x and change scroll speed.
  const wantX = input.down('ArrowLeft', 'a') ? 200 : input.down('ArrowRight', 'd') ? 500 : 320;
  t.x += clamp(wantX - t.x, -340 * dt, 340 * dt);
  t.x = clamp(t.x, TURKEY_MIN_X, TURKEY_MAX_X);

  let speed = 205;
  if (input.down('ArrowLeft', 'a')) speed = 140;
  if (input.down('ArrowRight', 'd')) speed = 275;
  if (t.dashT > 0) speed *= 1.9;
  if (t.boostT > 0) speed *= 1.35;
  if (t.slowT > 0) speed *= 0.55;
  if (t.hidden) speed *= 0.2;
  t.runPhase += dt * (speed / 40);
  // Footstep ticks.
  t.stepT -= dt;
  if (t.onGround && !t.hidden && t.stepT <= 0) { t.stepT = 0.3; sound.tone(170, 0.03, 'sine', 0.025); }
  return speed;
}

export function nearCover(G) {
  const t = G.turkey;
  for (const c of G.field.covers) {
    if (c.lane === t.lane && Math.abs(c.sx - t.x) < 85) return c;
  }
  return null;
}

function startHide(G, sound) {
  const t = G.turkey;
  t.hidden = true; t.hideT = 4.2;
  G.farmer.lastSeen = G.dist * 12;
  G.farmer.mode = 'search'; G.farmer.searchT = 2.6;
  sound.hide();
}

function endHide(G) {
  G.turkey.hidden = false; G.turkey.hideT = 0;
}

export function hurtTurkey(G, sound, cause) {
  const t = G.turkey;
  if (t.invuln > 0 || t.hidden) return false;
  G.lives -= 1;
  G.lastHurt = cause || 'farmer';
  t.invuln = 1.6; t.blink = 1.6;
  G.farmer.stunT = 2.0;
  G.farmer.wx -= 110;
  G.shake = 0.35;
  sound.hit();
  return true;
}
