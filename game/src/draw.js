// draw.js — every sprite is drawn with canvas paths. No image files.
import { LANES } from './util.js';

function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y, w, 9, 0, 0, 7); ctx.fill();
}

export function drawTurkey(ctx, G) {
  const t = G.turkey;
  const y = LANES[t.lane] - t.yOff;
  const x = t.x;
  if (t.hidden) {
    // Crouched inside the hay: only the eyes peek out.
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(x, LANES[t.lane] - 8, 46, 26, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x + 18, LANES[t.lane] - 22, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(x + 20, LANES[t.lane] - 22, 3, 0, 7); ctx.fill();
    return;
  }
  const blink = t.invuln > 0 && Math.floor(G.time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  shadow(ctx, x, LANES[t.lane] + 30, 40);
  const legSwing = Math.sin(t.runPhase) * (t.onGround ? 14 : 6);
  // Airborne: tuck the legs up; on the ground they reach the lane.
  const footY = t.onGround ? LANES[t.lane] + 28 : y + 32;
  // Legs.
  ctx.strokeStyle = '#e8862a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, y + 16); ctx.lineTo(x - 12 + legSwing, footY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y + 16); ctx.lineTo(x + 12 - legSwing, footY); ctx.stroke();
  // Tail fan.
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a9713f';
    ctx.save(); ctx.translate(x - 26, y - 2); ctx.rotate(-0.5 + i * 0.35 + Math.sin(t.runPhase) * 0.04);
    ctx.beginPath(); ctx.ellipse(-22, -8, 26, 11, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath(); ctx.ellipse(x, y, 36, 27, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#96622f';
  ctx.beginPath(); ctx.ellipse(x + 4, y + 4, 26, 18, 0, 0, 7); ctx.fill();
  // Wing.
  ctx.fillStyle = '#5f3a1a';
  ctx.beginPath(); ctx.ellipse(x - 2, y - 2 + Math.sin(t.runPhase * 2) * 2, 20, 12, -0.3, 0, 7); ctx.fill();
  // Neck and head.
  ctx.fillStyle = '#e8d8c0';
  ctx.beginPath(); ctx.ellipse(x + 26, y - 22, 11, 16, 0.3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 32, y - 38, 12, 0, 7); ctx.fill();
  // Beak, wattle, eye.
  ctx.fillStyle = '#e8862a';
  ctx.beginPath(); ctx.moveTo(x + 42, y - 40); ctx.lineTo(x + 56, y - 36); ctx.lineTo(x + 42, y - 32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.ellipse(x + 36, y - 28, 4, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(x + 34, y - 41, 3, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawFarmer(ctx, G) {
  const f = G.farmer;
  const x = f.sx;
  if (x === undefined || x < -120 || x > 1400) return;
  const y = LANES[1] + 6;
  const chase = f.mode === 'chase' || f.mode === 'corner';
  shadow(ctx, x, y + 34, 44);
  const sw = Math.sin(f.step * 9) * (chase ? 16 : 8);
  // Legs.
  ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x - 12 + sw, y + 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y); ctx.lineTo(x + 12 - sw, y + 34); ctx.stroke();
  // Body: red shirt, blue overalls.
  ctx.fillStyle = '#a93226';
  ctx.beginPath(); ctx.ellipse(x, y - 22, 26, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2e5fa3';
  ctx.fillRect(x - 20, y - 18, 40, 34);
  ctx.fillStyle = '#2e5fa3';
  ctx.fillRect(x - 18, y - 44, 8, 30); ctx.fillRect(x + 10, y - 44, 8, 30);
  // Arm + cleaver when chasing.
  ctx.strokeStyle = '#a93226'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + 18, y - 34); ctx.lineTo(x + 40, y - 14); ctx.stroke();
  if (chase) {
    ctx.fillStyle = '#c0c8d0';
    ctx.beginPath(); ctx.moveTo(x + 40, y - 14); ctx.lineTo(x + 62, y - 30); ctx.lineTo(x + 66, y - 18); ctx.lineTo(x + 46, y - 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(x + 36, y - 12, 12, 7);
  }
  // Head, beard, straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(x, y - 52, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath(); ctx.ellipse(x, y - 40, 12, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(x, y - 62, 30, 7, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 64, 14, Math.PI, 0); ctx.fill();
  // Eyes: angry when chasing.
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(x + 5, y - 54, 2.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 11, y - 54, 2.5, 0, 7); ctx.fill();
}

export function drawItem(ctx, it, time) {
  const y = LANES[it.lane];
  if (it.kind === 'fence') {
    ctx.fillStyle = '#6d4525';
    ctx.fillRect(it.sx - 34, y - 52, 8, 56); ctx.fillRect(it.sx + 26, y - 52, 8, 56);
    ctx.fillRect(it.sx - 40, y - 46, 80, 8); ctx.fillRect(it.sx - 40, y - 24, 80, 8);
  } else if (it.kind === 'puddle') {
    ctx.fillStyle = '#3d7ab8';
    ctx.beginPath(); ctx.ellipse(it.sx, y + 8, 46, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(it.sx - 12, y + 5, 18, 4, 0, 0, 7); ctx.fill();
  } else if (it.kind === 'fire') {
    ctx.fillStyle = '#5a3a20';
    ctx.fillRect(it.sx - 30, y - 6, 60, 10);
    const flick = Math.sin(time * 11 + it.x) * 4;
    ctx.fillStyle = '#e67e22';
    ctx.beginPath(); ctx.moveTo(it.sx - 24, y - 6); ctx.quadraticCurveTo(it.sx - 10, y - 52 + flick, it.sx, y - 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath(); ctx.moveTo(it.sx - 12, y - 6); ctx.quadraticCurveTo(it.sx + 2, y - 38 + flick, it.sx + 14, y - 6); ctx.closePath(); ctx.fill();
  } else if (it.kind === 'knife') {
    const ky = it.y - 30;
    ctx.save(); ctx.translate(it.sx, ky); ctx.rotate(0.5);
    ctx.fillStyle = '#c0c8d0';
    ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(6, -34); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2412'; ctx.fillRect(-6, 6, 12, 16);
    ctx.restore();
    // Shadow marker on the ground while falling.
    if (it.stuck <= 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.ellipse(it.sx, y + 10, 22, 5, 0, 0, 7); ctx.fill();
    }
  }
}

export function drawPickup(ctx, p, time) {
  const y = LANES[p.lane] - (p.kind === 'feather' ? 62 : 18);
  const bob = Math.sin(time * 3 + p.x) * 3;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath(); ctx.ellipse(p.sx, y + bob, 12, 20, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#27ae60';
    ctx.beginPath(); ctx.moveTo(p.sx - 10, y + 8 + bob); ctx.lineTo(p.sx - 20, y + 26 + bob); ctx.lineTo(p.sx - 2, y + 18 + bob); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(p.sx + 10, y + 8 + bob); ctx.lineTo(p.sx + 20, y + 26 + bob); ctx.lineTo(p.sx + 2, y + 18 + bob); ctx.closePath(); ctx.fill();
  } else if (p.kind === 'feather') {
    ctx.fillStyle = '#f39c12';
    ctx.beginPath(); ctx.ellipse(p.sx, y + bob, 9, 22, 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d35400'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.sx - 4, y + 20 + bob); ctx.lineTo(p.sx + 6, y - 22 + bob); ctx.stroke();
  } else {
    ctx.fillStyle = '#d35400';
    ctx.beginPath(); ctx.arc(p.sx, y + bob, 18, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8a86c';
    ctx.beginPath(); ctx.arc(p.sx, y + bob, 13, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a4a20'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.sx - 10, y - 8 + bob); ctx.lineTo(p.sx + 10, y + 8 + bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.sx + 10, y - 8 + bob); ctx.lineTo(p.sx - 10, y + 8 + bob); ctx.stroke();
  }
}

export function drawCover(ctx, c) {
  const y = LANES[c.lane];
  if (c.kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(c.sx, y + 4, 52, 30, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#a9713f'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(c.sx + i * 18, y - 18); ctx.lineTo(c.sx + i * 18 + 6, y + 10); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath(); ctx.arc(c.sx - 22, y - 6, 24, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(c.sx + 6, y - 16, 28, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(c.sx + 30, y - 2, 20, 0, 7); ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.arc(c.sx - 8, y - 20, 4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(c.sx + 18, y - 8, 4, 0, 7); ctx.fill();
  }
}

export function drawFloats(ctx, floats) {
  ctx.font = 'bold 22px Georgia'; ctx.textAlign = 'center';
  for (const f of floats) {
    ctx.globalAlpha = Math.max(0, f.life / 0.9);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}
