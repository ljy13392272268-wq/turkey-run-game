// hud.js — the HUD, the title / pause / end screens, and the banners.
// Button rects are stored on G.ui each frame for click handling.
import { VIEW_W, VIEW_H, LANES, FINISH_M, fmt } from './util.js';
import { inRect } from './input.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(30,18,8,0.78)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#e8a86c'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
}

export function drawHud(ctx, G) {
  ctx.textAlign = 'left';
  // Dark backing so the text reads over any background.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(12, 8, 420, 116);
  ctx.fillRect(1078, 8, 146, 86);
  // Score, top left.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px Georgia';
  ctx.fillText('SCORE ' + fmt(G.score), 22, 42);
  ctx.font = '20px Georgia';
  ctx.fillText(fmt(G.dist) + ' m', 22, 72);
  // Stage + progress, top centre.
  const stageNames = ['FARMYARD', 'BARN', 'THE KITCHEN', 'THE FOREST'];
  const dispStage = G.dist >= FINISH_M ? 3 : G.stage;
  const prog = Math.min(1, G.dist / FINISH_M);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(430, 18, 420, 34);
  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(434, 22, 412 * prog, 26);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(stageNames[dispStage] + '  ·  ' + Math.round(prog * 100) + '%', 640, 41);
  ctx.textAlign = 'left';
  // Lives, dash, corn, top right.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < G.lives ? '#e74c3c' : 'rgba(255,255,255,0.3)';
    const hx = 1090 + i * 34, hy = 34;
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8); ctx.bezierCurveTo(hx - 14, hy - 6, hx - 2, hy - 14, hx, hy - 4);
    ctx.bezierCurveTo(hx + 2, hy - 14, hx + 14, hy - 6, hx, hy + 8);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(1086, 52, 130, 12);
  ctx.fillStyle = '#5dade2';
  ctx.fillRect(1088, 54, 126 * (1 - G.turkey.dashCd / 2.2), 8);
  ctx.fillStyle = '#fff'; ctx.font = '18px Georgia';
  ctx.fillText('🌽 ' + G.corn + '   ✦ ' + G.feathers, 1086, 88);
  // Farmer badge.
  const gap = G.gap;
  let badge = '', col = '#f1c40f';
  if (G.farmer.mode === 'corner') { badge = 'BLOCKED! DASH PAST!'; col = '#e74c3c'; }
  else if (G.farmer.mode === 'chase' && gap < 30) { badge = 'CHASE! ' + Math.round(gap) + ' m BEHIND'; col = '#e74c3c'; }
  else if (G.farmer.mode === 'search') { badge = 'FARMER IS SEARCHING…'; col = '#f39c12'; }
  else { badge = 'FARMER ' + Math.round(Math.max(0, gap)) + ' m BACK'; col = '#f1c40f'; }
  ctx.fillStyle = col; ctx.font = 'bold 20px Georgia';
  ctx.fillText(badge, 22, 112);
  // Banner message.
  if (G.banner && G.banner.t > 0) {
    ctx.globalAlpha = Math.min(1, G.banner.t);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 30px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(G.banner.text, 640, 180);
    ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  // Mute button.
  G.ui.muteBtn = { x: 1240, y: 100, w: 30, h: 30 };
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(1240, 100, 30, 30);
  ctx.fillStyle = '#fff'; ctx.font = '18px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(G.sound.muted ? '✕' : '♪', 1255, 121);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, G) {
  panel(ctx, 290, 130, 700, 470);
  ctx.fillStyle = '#f7c98a'; ctx.font = 'bold 64px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', 640, 220);
  ctx.fillStyle = '#fff'; ctx.font = '28px Georgia';
  ctx.fillText('Thanksgiving Escape', 640, 262);
  ctx.font = '19px Georgia';
  ctx.fillText('The farmer wants roast turkey for Thanksgiving.', 640, 312);
  ctx.fillText('Run 2,200 m through the farmyard, the barn and', 640, 340);
  ctx.fillText('the kitchen — and do not get caught.', 640, 368);
  ctx.font = 'bold 19px Georgia'; ctx.fillStyle = '#f1c40f';
  ctx.fillText('↑↓ lanes   ←→ pace   SPACE jump   SHIFT dash', 640, 420);
  ctx.fillText('S by a haystack or bush: HIDE', 640, 448);
  ctx.fillStyle = '#fff'; ctx.font = '18px Georgia';
  ctx.fillText('Corn +10 · Golden feather +50 · Pie = speed boost', 640, 486);
  G.ui.startBtn = { x: 490, y: 510, w: 300, h: 56 };
  ctx.fillStyle = '#e67e22'; ctx.fillRect(490, 510, 300, 56);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Georgia';
  ctx.fillText('▶  START RUNNING', 640, 547);
  ctx.textAlign = 'left';
  if (G.best > 0) {
    ctx.fillStyle = '#f7c98a'; ctx.font = '18px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('Best score: ' + fmt(G.best), 640, 590);
    ctx.textAlign = 'left';
  }
}

export function drawPause(ctx, G) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 440, 280, 400, 200);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 44px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 350);
  G.ui.resumeBtn = { x: 520, y: 390, w: 240, h: 50 };
  ctx.fillStyle = '#e67e22'; ctx.fillRect(520, 390, 240, 50);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Georgia';
  ctx.fillText('RESUME', 640, 423);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, G) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 340, 170, 600, 420);
  const won = G.mode === 'escaped';
  ctx.fillStyle = won ? '#f1c40f' : '#e74c3c';
  ctx.font = 'bold 56px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', 640, 260);
  ctx.fillStyle = '#fff'; ctx.font = '24px Georgia';
  ctx.fillText(won ? 'You made it to the forest. Thanksgiving is safe.' : 'The farmer got you. The oven wins this year.', 640, 306);
  ctx.font = 'bold 30px Georgia';
  ctx.fillText('FINAL SCORE  ' + fmt(G.score), 640, 372);
  ctx.font = '20px Georgia';
  ctx.fillText(fmt(G.dist) + ' m  ·  🌽 ' + G.corn + '  ·  ✦ ' + G.feathers + '  ·  ' + Math.round(G.runTime) + ' s', 640, 412);
  G.ui.againBtn = { x: 470, y: 450, w: 340, h: 56 };
  ctx.fillStyle = '#e67e22'; ctx.fillRect(470, 450, 340, 56);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Georgia';
  ctx.fillText('↻  RUN AGAIN', 640, 486);
  ctx.fillText('M — back to title', 640, 540);
  ctx.textAlign = 'left';
}

export function clickButton(G, p) {
  const ui = G.ui;
  if (ui.muteBtn && inRect(p, ui.muteBtn)) { G.sound.muted = !G.sound.muted; return 'mute'; }
  if (G.mode === 'title' && ui.startBtn && inRect(p, ui.startBtn)) return 'start';
  if (G.mode === 'paused' && ui.resumeBtn && inRect(p, ui.resumeBtn)) return 'resume';
  if ((G.mode === 'caught' || G.mode === 'escaped') && ui.againBtn && inRect(p, ui.againBtn)) return 'again';
  return null;
}
