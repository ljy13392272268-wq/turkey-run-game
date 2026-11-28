// hud.js — the HUD, the title / pause / end screens, and the banners.
// Button rects are stored on G.ui each frame for click handling.
import { VIEW_W, VIEW_H, LANES, FINISH_M, fmt } from './util.js';
import { inRect } from './input.js';
import { nearCover } from './turkey.js';

function panel(ctx, x, y, w, h) {
  // Solid, so no cloud or gate label shows through the menu.
  ctx.fillStyle = '#1e1208';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#e8a86c'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
}

function outlineText(ctx, text, x, y) {
  ctx.strokeStyle = '#1a0f06'; ctx.lineWidth = 4;
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
}

export function drawHud(ctx, G) {
  ctx.textAlign = 'left';
  // Opaque backings so the text reads over any background, with the
  // top-left, top-centre and top-right kept as separate reserved zones.
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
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
  const dispStage = G.dist >= 2100 ? 3 : G.stage;
  const prog = Math.min(1, G.dist / FINISH_M);
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(430, 18, 420, 34);
  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(434, 22, 412 * prog, 26);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
  outlineText(ctx, stageNames[dispStage] + '  ·  ' + Math.round(prog * 100) + '%', 640, 41);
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
  ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(1086, 52, 130, 12);
  ctx.fillStyle = '#5dade2';
  ctx.fillRect(1088, 54, 126 * (1 - G.turkey.dashCd / 2.2), 8);
  ctx.fillStyle = '#fff'; ctx.font = '18px Georgia';
  ctx.fillText('🌽 ' + G.corn + '   ✦ ' + G.feathers, 1086, 88);
  // Farmer badge, its own line, in cream — and it tells the truth:
  // AHEAD when he is in front, BEHIND when he is behind, never a clamped 0.
  const gap = G.gap;
  let badge = '', col = '#f7c98a';
  if (G.farmer.mode === 'corner') { badge = 'BLOCKED! DASH PAST!'; col = '#e74c3c'; }
  else if (G.farmer.mode === 'chase' && gap >= 0 && gap < 30) { badge = 'CHASE! ' + Math.round(gap) + ' m BEHIND'; col = '#e74c3c'; }
  else if (G.farmer.mode === 'search') { badge = 'FARMER IS SEARCHING…'; col = '#f39c12'; }
  else if (gap < 0) { badge = 'FARMER ' + Math.round(-gap) + ' m AHEAD'; col = '#f7c98a'; }
  else { badge = 'FARMER ' + Math.round(gap) + ' m BACK'; col = '#f7c98a'; }
  ctx.fillStyle = col; ctx.font = 'bold 20px Georgia';
  ctx.fillText(badge, 22, 112);
  // Hide prompt when a haystack or bush is in reach.
  if (!G.turkey.hidden && nearCover(G)) {
    ctx.fillStyle = '#f7c98a'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
    outlineText(ctx, 'S — HIDE', G.turkey.x, LANES[G.turkey.lane] - 96);
    ctx.textAlign = 'left';
  }
  // Banner message.
  if (G.banner && G.banner.t > 0) {
    ctx.globalAlpha = Math.min(1, G.banner.t);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 30px Georgia'; ctx.textAlign = 'center';
    outlineText(ctx, G.banner.text, 640, 180);
    ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  // Mute button.
  G.ui.muteBtn = { x: 1240, y: 100, w: 30, h: 30 };
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(1240, 100, 30, 30);
  ctx.fillStyle = '#fff'; ctx.font = '18px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(G.sound.muted ? '✕' : '♪', 1255, 121);
  ctx.textAlign = 'left';
}

function drawMuteBtn(ctx, G) {
  G.ui.muteBtn = { x: 1240, y: 100, w: 30, h: 30 };
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(1240, 100, 30, 30);
  ctx.fillStyle = '#fff'; ctx.font = '18px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(G.sound.muted ? '✕' : '♪', 1255, 121);
  ctx.textAlign = 'left';
}

// The title's key art: the kitchen oven glowing on the right. The turkey
// and the farmer themselves are placed by the title shot state (bottom
// band, lane 2) and drawn by the normal render pass underneath.
function drawTitleArt(ctx, G) {
  const glow = ctx.createRadialGradient(1140, 690, 20, 1140, 690, 260);
  glow.addColorStop(0, 'rgba(255,170,60,0.55)');
  glow.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = glow; ctx.fillRect(880, 430, 400, 370);
  ctx.fillStyle = '#2c1a0e';
  ctx.fillRect(1060, 560, 150, 190);
  ctx.fillStyle = '#e67e22';
  ctx.beginPath(); ctx.moveTo(1085, 740); ctx.quadraticCurveTo(1135, 640, 1185, 740); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath(); ctx.moveTo(1105, 740); ctx.quadraticCurveTo(1135, 680, 1165, 740); ctx.closePath(); ctx.fill();
}

export function drawTitle(ctx, G) {
  drawTitleArt(ctx, G);
  panel(ctx, 290, 100, 700, 500);
  ctx.fillStyle = '#f7c98a'; ctx.font = 'bold 64px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', 640, 190);
  ctx.fillStyle = '#fff'; ctx.font = '28px Georgia';
  ctx.fillText('Thanksgiving Escape', 640, 232);
  ctx.font = '19px Georgia';
  ctx.fillText('The farmer wants roast turkey for Thanksgiving.', 640, 282);
  ctx.fillText('Run 2,200 m through the farmyard, the barn and', 640, 310);
  ctx.fillText('the kitchen — and do not get caught.', 640, 338);
  ctx.font = 'bold 19px Georgia'; ctx.fillStyle = '#f1c40f';
  ctx.fillText('↑↓ lanes   ←→ pace   SPACE jump   SHIFT dash', 640, 390);
  ctx.fillText('S by a haystack or bush: HIDE', 640, 418);
  ctx.fillStyle = '#fff'; ctx.font = '18px Georgia';
  ctx.fillText('P pause · M mute · R restart', 640, 448);
  ctx.fillText('Corn +10 · Golden feather +50 · Pie = speed boost', 640, 478);
  G.ui.startBtn = { x: 490, y: 498, w: 300, h: 56 };
  ctx.fillStyle = '#e67e22'; ctx.fillRect(490, 498, 300, 56);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Georgia';
  ctx.fillText('▶  START RUNNING', 640, 535);
  ctx.textAlign = 'left';
  if (G.best > 0) {
    ctx.fillStyle = '#f7c98a'; ctx.font = '18px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('Best score: ' + fmt(G.best) + '  ·  Seed ' + G.seed, 640, 584);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#f7c98a'; ctx.font = '18px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('Seed ' + G.seed, 640, 584);
    ctx.textAlign = 'left';
  }
  drawMuteBtn(ctx, G);
}

export function drawPause(ctx, G) {
  ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 440, 250, 400, 300);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 44px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 320);
  G.ui.resumeBtn = { x: 520, y: 350, w: 240, h: 48 };
  ctx.fillStyle = '#e67e22'; ctx.fillRect(520, 350, 240, 48);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Georgia';
  ctx.fillText('RESUME', 640, 381);
  G.ui.restartBtn = { x: 520, y: 408, w: 240, h: 48 };
  ctx.fillStyle = '#a9713f'; ctx.fillRect(520, 408, 240, 48);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Georgia';
  ctx.fillText('RESTART', 640, 439);
  G.ui.quitBtn = { x: 520, y: 466, w: 240, h: 48 };
  ctx.fillStyle = '#5a3a20'; ctx.fillRect(520, 466, 240, 48);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Georgia';
  ctx.fillText('QUIT TO TITLE', 640, 497);
  ctx.font = '16px Georgia';
  ctx.fillText('P resume · R restart · M title', 640, 534);
  ctx.textAlign = 'left';
  drawMuteBtn(ctx, G);
}

function rankFor(score) {
  if (score >= 5000) return 'LEGENDARY ESCAPE';
  if (score >= 4000) return 'MASTER RUNNER';
  if (score >= 2500) return 'CLEVER BIRD';
  return 'LUCKY BIRD';
}

export function drawEnd(ctx, G) {
  ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 340, 150, 600, 470);
  const won = G.mode === 'escaped';
  ctx.fillStyle = won ? '#f1c40f' : '#e74c3c';
  ctx.font = 'bold 56px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', 640, 240);
  ctx.fillStyle = '#fff'; ctx.font = '24px Georgia';
  const endLine = won ? 'You made it to the forest. Thanksgiving is safe.'
    : G.lastHurt === 'knife' ? 'A carving knife found you. The oven wins this year.'
    : G.lastHurt === 'fire' ? 'The oven got you first. The farmer is hungry.'
    : G.lastHurt === 'fence' ? 'Tripped on a fence. The farmer caught up.'
    : 'The farmer got you. The oven wins this year.';
  ctx.fillText(endLine, 640, 286);
  ctx.font = 'bold 30px Georgia';
  ctx.fillText('FINAL SCORE  ' + fmt(G.score), 640, 352);
  ctx.font = '20px Georgia';
  ctx.fillText(fmt(G.dist) + ' m  ·  🌽 ' + G.corn + '  ·  ✦ ' + G.feathers + '  ·  ' + Math.round(G.runTime) + ' s', 640, 392);
  ctx.fillStyle = '#f7c98a'; ctx.font = 'bold 20px Georgia';
  ctx.fillText(G.newBest ? '★ NEW BEST! ★' : 'Best: ' + fmt(G.best), 640, 428);
  ctx.fillStyle = '#f1c40f';
  ctx.fillText('RANK: ' + rankFor(G.score), 640, 462);
  G.ui.againBtn = { x: 470, y: 500, w: 340, h: 56 };
  ctx.fillStyle = '#e67e22'; ctx.fillRect(470, 500, 340, 56);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Georgia';
  ctx.fillText('↻  RUN AGAIN', 640, 536);
  ctx.fillStyle = '#fff'; ctx.font = '18px Georgia';
  ctx.fillText('R — run again · M — back to title', 640, 596);
  ctx.textAlign = 'left';
  drawMuteBtn(ctx, G);
}

export function clickButton(G, p) {
  const ui = G.ui;
  if (ui.muteBtn && inRect(p, ui.muteBtn)) { G.sound.muted = !G.sound.muted; return 'mute'; }
  if (G.mode === 'title' && ui.startBtn && inRect(p, ui.startBtn)) return 'start';
  if (G.mode === 'paused' && ui.resumeBtn && inRect(p, ui.resumeBtn)) return 'resume';
  if (G.mode === 'paused' && ui.restartBtn && inRect(p, ui.restartBtn)) return 'restart';
  if (G.mode === 'paused' && ui.quitBtn && inRect(p, ui.quitBtn)) return 'quit';
  if ((G.mode === 'caught' || G.mode === 'escaped') && ui.againBtn && inRect(p, ui.againBtn)) return 'again';
  return null;
}
