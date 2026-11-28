// turkey.js — the player. Three lanes, pace control, jump, dash, hide.
import { TURKEY_MIN_X, TURKEY_MAX_X, clamp, nearCover, PX_PER_M } from './util.js';
import { onTurkeyHidden } from './farmer.js';

export function createTurkey() {
  return {
    lane: 1, x: 300, yOff: 0, vy: 0, onGround: true,
    hidden: false, hideT: 0, invuln: 0, dashT: 0, dashCd: 0, dashRamp: 0,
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
  // WASD works alongside the arrows: W is lane-up (S stays hide),
  // A/D are the pace keys. A hidden turkey cannot change lanes: the
  // eyes would drift out of the cover into the next lane. The keys
  // are consumed once used, so a frame that runs two update steps
  // cannot jump two lanes on one press.
  if (input.pressed('ArrowUp', 'w') && !t.hidden) { t.lane = Math.max(0, t.lane - 1); sound.click(); input.consume('ArrowUp', 'w'); }
  if (input.pressed('ArrowDown') && !t.hidden) { t.lane = Math.min(2, t.lane + 1); sound.click(); input.consume('ArrowDown'); }
  if (input.pressed('s')) {
    const cover = nearCover(G);
    if (cover && !t.hidden) startHide(G, sound, cover);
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
  // Dash. It ramps to full speed over 0.15 s instead of jumping there,
  // so a first-time dash does not overshoot straight into a fence.
  if (input.pressed('Shift') && t.dashCd <= 0 && !t.hidden) {
    t.dashT = 0.35; t.dashCd = 2.2; t.dashRamp = 0; sound.dash();
  }
  t.dashT = Math.max(0, t.dashT - dt);
  if (t.dashT > 0) t.dashRamp = Math.min(1, t.dashRamp + dt / 0.15);
  // Hide countdown. If the farmer is right behind when the hide runs
  // out, it auto-extends 0.5 s (up to four times, until he walks past)
  // instead of handing the turkey to him; emerging always gives a
  // 0.6 s grace window.
  if (t.hidden) {
    t.hideT -= dt;
    if (t.hideT <= 0) {
      const gap = (G.dist * PX_PER_M - G.farmer.wx) / PX_PER_M;
      if (gap >= 0 && gap < 5 && G.hideExtends < 4) {
        t.hideT = 0.5; G.hideExtends += 1;
      } else {
        endHide(G);
        if (gap > 15 || G.farmer.mode === 'patrol') G.banner = { text: 'He lost you — run!', t: 1.6 };
      }
    } else if (input.pressed('ArrowLeft', 'ArrowRight', ' ')) endHide(G);
  }
  // Pace keys move the turkey's screen x and change scroll speed.
  const left = input.down('ArrowLeft', 'a');
  const right = input.down('ArrowRight', 'd');
  const wantX = left ? 200 : right ? 500 : 320;
  t.x += clamp(wantX - t.x, -340 * dt, 340 * dt);
  t.x = clamp(t.x, TURKEY_MIN_X, TURKEY_MAX_X);

  let speed = 205;
  if (left) speed = 140;
  if (right) speed = 275;
  if (t.dashT > 0) speed *= 1 + 0.9 * t.dashRamp;
  if (t.boostT > 0) speed *= 1.35;
  if (t.slowT > 0) speed *= 0.55;
  if (t.hidden) speed *= 0.2;
  t.runPhase += dt * (speed / 40);
  // Footstep ticks.
  t.stepT -= dt;
  if (t.onGround && !t.hidden && t.stepT <= 0) { t.stepT = 0.3; sound.tone(170, 0.03, 'sine', 0.025); }
  return speed;
}

function startHide(G, sound, cover) {
  const t = G.turkey;
  t.hidden = true; t.hideT = 4.2;
  G.hideExtends = 0;
  // Remember what the turkey hid in, so the hidden drawing matches it
  // (a bush stays a bush) and the real cover is not painted twice.
  G.hideKind = cover.kind; G.hideCover = cover;
  onTurkeyHidden(G);
  sound.hide();
}

function endHide(G) {
  G.turkey.hidden = false; G.turkey.hideT = 0; G.hideCover = null;
  // A short grace window on emerging, so stepping out of cover is
  // never an instant catch.
  G.turkey.invuln = Math.max(G.turkey.invuln, 0.6);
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
  // Half a second of slow motion on every hit, so the player sees
  // what caught them instead of just losing a heart.
  G.slowT = 0.5;
  sound.hit();
  return true;
}
