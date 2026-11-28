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
  // On the title screen the turkey is the hero: 1.55x, so the cover's
  // protagonist reads at a glance instead of a small bird at the edge.
  const hero = G.mode === 'title' ? 1.55 : 1;
  ctx.save();
  if (hero !== 1) { ctx.translate(x, y); ctx.scale(hero, hero); ctx.translate(-x, -y); }
  if (t.hidden) {
    // Crouched in cover: only the eyes peek out. In the kitchen the cover
    // is a cabinet door, so the eyes peek over its top edge instead; in
    // the forest it is a fallen log. The forest is only the last 100 m,
    // still stage 2 in the code, so the distance check has to come
    // first — or the kitchen cabinet wins there and the turkey hides
    // behind a cabinet in the woods.
    if (G.dist >= 2100) {
      ctx.fillStyle = '#5a3a20';
      ctx.fillRect(x - 46, LANES[t.lane] - 2, 92, 26);
      ctx.fillStyle = '#8a5a30';
      ctx.fillRect(x - 46, LANES[t.lane] - 2, 92, 8);
      ctx.fillStyle = '#f7e8c8';
      ctx.beginPath(); ctx.arc(x + 12, LANES[t.lane] - 8, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(x + 14, LANES[t.lane] - 8, 3.5, 0, 7); ctx.fill();
      ctx.restore();
      return;
    }
    if (G.stage === 2) {
      ctx.fillStyle = '#6d4525';
      ctx.fillRect(x - 46, LANES[t.lane] - 6, 92, 30);
      ctx.fillStyle = '#f7e8c8';
      ctx.beginPath(); ctx.arc(x + 12, LANES[t.lane] - 12, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(x + 14, LANES[t.lane] - 12, 3.5, 0, 7); ctx.fill();
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(x, LANES[t.lane] - 8, 46, 26, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x + 18, LANES[t.lane] - 22, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(x + 20, LANES[t.lane] - 22, 3, 0, 7); ctx.fill();
    ctx.restore();
    return;
  }
  const blink = t.invuln > 0 && Math.floor(G.time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  // Dash afterimages: two fading ghosts behind the bird, so the 0.35 s
  // burst reads as speed instead of a single noise.
  if (t.dashT > 0) {
    ctx.fillStyle = 'rgba(122,74,34,0.28)';
    ctx.beginPath(); ctx.ellipse(x - 26, y, 30, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(122,74,34,0.14)';
    ctx.beginPath(); ctx.ellipse(x - 52, y, 24, 18, 0, 0, 7); ctx.fill();
  }
  shadow(ctx, x, LANES[t.lane] + 30, 40);
  const legSwing = Math.sin(t.runPhase) * (t.onGround ? 14 : 6);
  // Airborne: tuck the legs up; on the ground they reach the lane.
  const footY = t.onGround ? LANES[t.lane] + 28 : y + 32;
  // Legs.
  ctx.strokeStyle = '#e8862a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, y + 16); ctx.lineTo(x - 12 + legSwing, footY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y + 16); ctx.lineTo(x + 12 - legSwing, footY); ctx.stroke();
  // Tail fan, tucked close to the body so it reads as one bird.
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a9713f';
    ctx.save(); ctx.translate(x - 20, y - 2); ctx.rotate(-0.5 + i * 0.35 + Math.sin(t.runPhase) * 0.04);
    ctx.beginPath(); ctx.ellipse(-16, -6, 22, 10, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  // Body. The rim light is only the upper-left arc (10 to 1 o'clock):
  // a full outline turns the bird into a nest or a bowl. A darker
  // belly inside gives the body volume.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath(); ctx.ellipse(x, y, 36, 27, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#f7c98a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y, 36, 27, 0, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
  ctx.fillStyle = '#96622f';
  ctx.beginPath(); ctx.ellipse(x + 4, y + 4, 26, 18, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5f3a1a';
  ctx.beginPath(); ctx.ellipse(x + 2, y + 14, 22, 10, 0, 0, 7); ctx.fill();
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
  ctx.restore();
}

export function drawFarmer(ctx, G) {
  const f = G.farmer;
  const x = f.sx;
  if (x === undefined || x < -120 || x > 1400) return;
  // He runs in a lane now, and drifts toward the turkey's lane in a chase.
  const y = LANES[f.lane] + 6;
  const chase = f.mode === 'chase' || f.mode === 'guard' || f.mode === 'approach' || f.mode === 'exit';
  const guard = f.mode === 'guard';
  const hero = G.mode === 'title' ? 1.55 : 1;
  ctx.save();
  if (hero !== 1) { ctx.translate(x, y); ctx.scale(hero, hero); ctx.translate(-x, -y); }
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
  // Arms. On guard he stands blocking the door with both arms raised
  // and the cleaver up high — the visual answer to "why can't I jump
  // over him": he is a wall, not a hurdle.
  ctx.strokeStyle = '#a93226'; ctx.lineWidth = 9;
  if (guard) {
    ctx.beginPath(); ctx.moveTo(x - 16, y - 34); ctx.lineTo(x - 30, y - 72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 16, y - 34); ctx.lineTo(x + 30, y - 72); ctx.stroke();
    ctx.fillStyle = '#c0c8d0';
    // The blade meets the handle: its lowest point is y-76, the
    // handle's top edge — an 8 px gap used to float it above the hand.
    ctx.beginPath(); ctx.moveTo(x + 26, y - 88); ctx.lineTo(x + 48, y - 104); ctx.lineTo(x + 52, y - 92); ctx.lineTo(x + 32, y - 76); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(x + 24, y - 76, 12, 7);
  } else {
    ctx.beginPath(); ctx.moveTo(x + 18, y - 34); ctx.lineTo(x + 40, y - 14); ctx.stroke();
    if (chase) {
      ctx.fillStyle = '#c0c8d0';
      ctx.beginPath(); ctx.moveTo(x + 40, y - 14); ctx.lineTo(x + 62, y - 30); ctx.lineTo(x + 66, y - 18); ctx.lineTo(x + 46, y - 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(x + 36, y - 12, 12, 7);
    }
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
  ctx.restore();
}

// The blocked lane at a gate: a red zone on the ground under the
// farmer, so the player sees which lane is closed before reaching it.
export function drawGateMark(ctx, G) {
  const f = G.farmer;
  if (f.mode !== 'guard' || f.sx === undefined) return;
  const y = LANES[f.lane];
  ctx.fillStyle = 'rgba(231,76,60,0.28)';
  ctx.fillRect(f.sx - 70, y - 34, 140, 68);
  ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(f.sx - 34, y - 22); ctx.lineTo(f.sx + 34, y + 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(f.sx + 34, y - 22); ctx.lineTo(f.sx - 34, y + 22); ctx.stroke();
}

export function drawItem(ctx, it, time, stage) {
  const y = LANES[it.lane];
  if (it.kind === 'fence') {
    if (stage === 3) {
      // In the forest a fence is a fallen log across the lane.
      ctx.fillStyle = '#5a3a20';
      ctx.fillRect(it.sx - 44, y - 18, 88, 30);
      ctx.fillStyle = '#8a5a30';
      ctx.fillRect(it.sx - 44, y - 18, 88, 10);
      ctx.fillStyle = '#3a2412';
      ctx.beginPath(); ctx.arc(it.sx - 44, y - 3, 15, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(it.sx + 44, y - 3, 15, 0, 7); ctx.fill();
      return;
    }
    if (stage === 2) {
      // In the kitchen a fence is an oven door: steel, a glowing round
      // window and a handle bar.
      ctx.fillStyle = '#3a3f45';
      ctx.fillRect(it.sx - 40, y - 64, 80, 68);
      ctx.fillStyle = '#22262b';
      ctx.fillRect(it.sx - 40, y - 64, 80, 8);
      ctx.fillStyle = '#e67e22';
      ctx.beginPath(); ctx.arc(it.sx, y - 32, 18, 0, 7); ctx.fill();
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath(); ctx.arc(it.sx, y - 32, 11, 0, 7); ctx.fill();
      ctx.fillStyle = '#c0c8d0';
      ctx.fillRect(it.sx - 30, y - 58, 60, 6);
      return;
    }
    ctx.fillStyle = '#6d4525';
    ctx.fillRect(it.sx - 34, y - 52, 8, 56); ctx.fillRect(it.sx + 26, y - 52, 8, 56);
    ctx.fillRect(it.sx - 40, y - 46, 80, 8); ctx.fillRect(it.sx - 40, y - 24, 80, 8);
  } else if (it.kind === 'puddle') {
    ctx.fillStyle = '#3d7ab8';
    ctx.beginPath(); ctx.ellipse(it.sx, y + 8, 46, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(it.sx - 12, y + 5, 18, 4, 0, 0, 7); ctx.fill();
  } else if (it.kind === 'fire') {
    if (stage === 3) {
      // In the forest the oven is a campfire: a ring of stones, flames.
      ctx.fillStyle = '#6b6b6b';
      ctx.beginPath(); ctx.arc(it.sx - 26, y + 2, 8, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(it.sx + 26, y + 2, 8, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(it.sx, y + 8, 8, 0, 7); ctx.fill();
      const flick = Math.sin(time * 11 + it.x) * 4;
      ctx.fillStyle = '#e67e22';
      ctx.beginPath(); ctx.moveTo(it.sx - 24, y + 4); ctx.quadraticCurveTo(it.sx - 10, y - 40 + flick, it.sx, y + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath(); ctx.moveTo(it.sx - 12, y + 4); ctx.quadraticCurveTo(it.sx + 2, y - 26 + flick, it.sx + 14, y + 4); ctx.closePath(); ctx.fill();
      return;
    }
    // An oven: steel body with a door frame, an arched fire mouth,
    // a handle on the right, two knobs and two feet — a kitchen
    // appliance, not a black box with a white bar.
    ctx.fillStyle = '#2c2f33';
    ctx.fillRect(it.sx - 42, y - 58, 84, 62);
    ctx.fillStyle = '#1a1d20';
    ctx.fillRect(it.sx - 42, y - 58, 84, 10);
    ctx.strokeStyle = '#c0c8d0'; ctx.lineWidth = 3;
    ctx.strokeRect(it.sx - 36, y - 48, 72, 48);
    const flick = Math.sin(time * 11 + it.x) * 4;
    ctx.fillStyle = '#e67e22';
    ctx.beginPath(); ctx.moveTo(it.sx - 26, y + 4);
    ctx.quadraticCurveTo(it.sx - 26, y - 42 + flick, it.sx, y - 46 + flick);
    ctx.quadraticCurveTo(it.sx + 26, y - 42 + flick, it.sx + 26, y + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath(); ctx.moveTo(it.sx - 14, y + 4);
    ctx.quadraticCurveTo(it.sx - 14, y - 28 + flick, it.sx, y - 32 + flick);
    ctx.quadraticCurveTo(it.sx + 14, y - 28 + flick, it.sx + 14, y + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c0c8d0';
    ctx.fillRect(it.sx + 38, y - 48, 5, 36);
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath(); ctx.arc(it.sx - 22, y - 53, 4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(it.sx - 8, y - 53, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1d20';
    ctx.fillRect(it.sx - 38, y + 4, 10, 6);
    ctx.fillRect(it.sx + 28, y + 4, 10, 6);
  } else if (it.kind === 'knife') {
    const ky = it.y - 6;
    ctx.save(); ctx.translate(it.sx, ky); ctx.rotate(0.5);
    ctx.fillStyle = '#c0c8d0';
    ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(6, -34); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2412'; ctx.fillRect(-6, -50, 12, 16);
    ctx.restore();
    // Shadow marker on the ground while falling. A hanging knife
    // (stuck = -1) casts none — it has not dropped yet.
    if (it.stuck === 0) {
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

export function drawCover(ctx, c, stage) {
  const y = LANES[c.lane];
  if (c.kind === 'hay') {
    if (stage === 3) {
      // In the forest hay is a mossy fallen log.
      ctx.fillStyle = '#5a3a20';
      ctx.fillRect(c.sx - 52, y - 14, 104, 28);
      ctx.fillStyle = '#2e7d32';
      ctx.fillRect(c.sx - 52, y - 14, 104, 8);
      ctx.fillStyle = '#3a2412';
      ctx.beginPath(); ctx.arc(c.sx - 52, y, 14, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(c.sx + 52, y, 14, 0, 7); ctx.fill();
      return;
    }
    if (stage === 2) {
      // In the kitchen hay is a wooden cabinet with pots on top.
      ctx.fillStyle = '#6d4525';
      ctx.fillRect(c.sx - 46, y - 56, 92, 60);
      ctx.fillStyle = '#8a5a30';
      ctx.fillRect(c.sx - 40, y - 50, 80, 48);
      ctx.strokeStyle = '#4a2e1a'; ctx.lineWidth = 3;
      ctx.strokeRect(c.sx - 40, y - 50, 80, 48);
      ctx.beginPath(); ctx.moveTo(c.sx, y - 50); ctx.lineTo(c.sx, y - 2); ctx.stroke();
      ctx.fillStyle = '#c0c8d0';
      ctx.beginPath(); ctx.arc(c.sx - 10, y - 26, 4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(c.sx + 10, y - 26, 4, 0, 7); ctx.fill();
      ctx.fillStyle = '#444';
      ctx.beginPath(); ctx.arc(c.sx - 28, y - 66, 12, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(c.sx + 24, y - 64, 10, 0, 7); ctx.fill();
      return;
    }
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(c.sx, y + 4, 52, 30, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#a9713f'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(c.sx + i * 18, y - 18); ctx.lineTo(c.sx + i * 18 + 6, y + 10); ctx.stroke();
    }
  } else {
    if (stage === 3) {
      // In the forest a bush is a tree stump with mushrooms.
      ctx.fillStyle = '#5a3a20';
      ctx.fillRect(c.sx - 26, y - 34, 52, 38);
      ctx.fillStyle = '#8a5a30';
      ctx.beginPath(); ctx.ellipse(c.sx, y - 34, 28, 8, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(c.sx, y - 34, 18, 5, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#c0392b';
      ctx.beginPath(); ctx.arc(c.sx - 14, y - 44, 7, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(c.sx + 16, y - 40, 5, 0, 7); ctx.fill();
      return;
    }
    if (stage === 2) {
      // In the kitchen a bush is a potted herb plant.
      ctx.fillStyle = '#a85a32';
      ctx.beginPath(); ctx.moveTo(c.sx - 26, y + 4); ctx.lineTo(c.sx + 26, y + 4); ctx.lineTo(c.sx + 18, y + 30); ctx.lineTo(c.sx - 18, y + 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath(); ctx.arc(c.sx - 16, y - 14, 18, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(c.sx + 8, y - 24, 22, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(c.sx + 24, y - 8, 14, 0, 7); ctx.fill();
      return;
    }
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

// The dust puff the farmer leaves behind when he jumps to a gate
// from on screen: three fading tan circles, gone in 0.2 s.
export function drawDust(ctx, dust) {
  for (const d of dust) {
    const a = 0.5 * Math.max(0, d.life / d.max);
    ctx.fillStyle = `rgba(214,180,130,${a})`;
    ctx.beginPath(); ctx.arc(d.x - 14, d.y, 16, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(d.x + 10, d.y - 6, 12, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(d.x + 22, d.y + 2, 10, 0, 7); ctx.fill();
  }
}
