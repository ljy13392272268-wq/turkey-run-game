// scenery.js — the three stages plus the forest gate. Sky, ground and the
// big background props are all drawn here; the game pieces live in draw.js.
import { VIEW_W, VIEW_H, LANES, PX_PER_M } from './util.js';

const SKY = [
  { top: '#e8823a', mid: '#f7c98a', ground: '#c98a4b', band: ['#b5773a', '#a96a33', '#9a5f2c'] },
  { top: '#7a4a2b', mid: '#a9713f', ground: '#8a5a30', band: ['#8a5a30', '#7a4a28', '#6b3e20'] },
  { top: '#8a5a3c', mid: '#c08a5a', ground: '#7a4a2e', band: ['#5f3a24', '#52311e', '#452819'] },
  { top: '#1e4d24', mid: '#4a7a30', ground: '#3f6b28', band: ['#3a5a26', '#324e20', '#2a421a'] },
];

export function drawBackground(ctx, G) {
  // The forest starts at 2,100 m, so the player really runs 100 m in it.
  const stage = G.dist >= 2100 ? 3 : G.stage;
  const s = SKY[stage];
  const cam = G.dist * PX_PER_M - G.turkey.x;
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 540);
  sky.addColorStop(0, s.top); sky.addColorStop(0.7, s.mid); sky.addColorStop(1, s.ground);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, 560);
  // Sun and clouds (farmyard only, warm light).
  if (stage === 0) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(1050, 165, 52, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    cloud(ctx, 220 - (cam * 0.05 % 1400), 90); cloud(ctx, 700 - (cam * 0.05 % 1400), 150);
    // Depth for the longest stretch: a parallax fence line, a barn
    // silhouette and haystacks, all muted so they never fight the
    // foreground. The horizon hills sit in front of their feet.
    const par = cam * 0.35;
    ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 452); ctx.lineTo(VIEW_W, 452); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 472); ctx.lineTo(VIEW_W, 472); ctx.stroke();
    for (let x = 60 - (par % 120); x < VIEW_W + 60; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, 436); ctx.lineTo(x, 488); ctx.stroke();
    }
    const bx = 980 - (par % 1400);
    ctx.fillStyle = '#5a3a20';
    ctx.fillRect(bx, 420, 180, 100);
    ctx.beginPath(); ctx.moveTo(bx - 10, 420); ctx.lineTo(bx + 30, 370); ctx.lineTo(bx + 90, 350); ctx.lineTo(bx + 150, 370); ctx.lineTo(bx + 190, 420); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a30';
    for (const hx of [240, 720]) {
      const sx = hx - (par % 900);
      ctx.beginPath(); ctx.ellipse(sx, 505, 70, 22, 0, 0, 7); ctx.fill();
    }
  }
  if (stage === 1) {
    // Barn beams and hanging lanterns, plus hay bales, a pitchfork and
    // wall hooks so the wall is not one empty brown field.
    ctx.fillStyle = '#4a2e1a';
    for (let i = 0; i < 5; i++) ctx.fillRect(i * 300 - (cam * 0.3 % 300), 0, 26, 540);
    for (let i = 0; i < 4; i++) {
      const lx = i * 340 + 120 - (cam * 0.3 % 340);
      ctx.fillStyle = '#3a2412'; ctx.fillRect(lx - 1, 0, 2, 96);
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(lx, 118, 14, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,180,70,0.25)';
      ctx.beginPath(); ctx.arc(lx, 118, 34, 0, 7); ctx.fill();
    }
    // Hay bales stacked against the wall.
    for (let i = 0; i < 3; i++) {
      const bx = i * 420 + 180 - (cam * 0.3 % 420);
      ctx.fillStyle = '#d9a441';
      ctx.beginPath(); ctx.ellipse(bx, 470, 70, 38, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#a9713f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx - 50, 450); ctx.lineTo(bx + 50, 450); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx - 50, 470); ctx.lineTo(bx + 50, 470); ctx.stroke();
    }
    // A pitchfork and a coiled rope on the wall.
    const fx = 900 - (cam * 0.3 % 900);
    ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(fx, 300); ctx.lineTo(fx, 470); ctx.stroke();
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(fx + i * 12, 300); ctx.lineTo(fx + i * 12, 262); ctx.stroke();
    }
    ctx.strokeStyle = '#c98a4b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(150 - (cam * 0.3 % 300), 380, 26, 0, 7); ctx.stroke();
  }
  if (stage === 2) {
    // Kitchen tiles and the menu board, moved down so it clears the HUD.
    // The tiles scroll with the run (0.25x), like the barn beams — the
    // menu board and the hanging pots stay fixed, so the shot's
    // composition holds. One extra column each side covers the edges
    // at any scroll offset.
    const tileShift = (cam * 0.25) % 78;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let y = 0; y < 9; y++) for (let x = -1; x < 18; x++) ctx.fillRect(x * 78 + (y % 2 ? 39 : 0) - 39 - tileShift, y * 62, 74, 58);
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(880, 200, 330, 150);
    ctx.fillStyle = '#f7e8c8';
    ctx.font = 'bold 26px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('TONIGHT', 1045, 248);
    ctx.fillText('ROAST TURKEY', 1045, 286);
    ctx.font = '16px Georgia';
    ctx.fillText('— the farmer is hungry —', 1045, 318);
    ctx.textAlign = 'left';
    // Hanging pots.
    for (let i = 0; i < 4; i++) {
      const px = 120 + i * 150;
      ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 150); ctx.stroke();
      ctx.fillStyle = '#444';
      ctx.beginPath(); ctx.arc(px, 176, 30, 0, 7); ctx.fill();
    }
  }
  if (stage === 3) {
    // Forest: deep pine green with a golden backlight, and a row of pines.
    const glow = ctx.createRadialGradient(1020, 180, 20, 1020, 180, 320);
    glow.addColorStop(0, 'rgba(255,210,110,0.5)');
    glow.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = glow; ctx.fillRect(700, 0, 580, 500);
    for (let i = 0; i < 8; i++) {
      const tx = i * 190 + 60 - (cam * 0.3 % 190);
      ctx.fillStyle = '#16381c';
      ctx.beginPath(); ctx.moveTo(tx, 540); ctx.lineTo(tx + 34, 420); ctx.lineTo(tx + 68, 540); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1e4d24';
      ctx.beginPath(); ctx.moveTo(tx + 10, 500); ctx.lineTo(tx + 34, 410); ctx.lineTo(tx + 58, 500); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(tx + 28, 540, 12, 20);
    }
  }
  // Horizon hills / treeline — only outdoors. In the kitchen the wall
  // meets the floor at a countertop edge, not a hill line; in the
  // forest the pines are the treeline, and a hill would cut them off.
  if (stage === 2) {
    ctx.fillStyle = '#4a2e1a';
    ctx.fillRect(0, 540, VIEW_W, 20);
  } else if (stage !== 3) {
    ctx.fillStyle = '#7a5a30';
    ctx.beginPath(); ctx.moveTo(0, 540);
    for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 500 + Math.sin((x + cam * 0.4) / 220) * 18);
    ctx.lineTo(VIEW_W, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
  }
  // Ground: one solid base from the first lane to the bottom of the
  // canvas, then the three lane bands on top. The base used to stop at
  // each band, leaving three unpainted strips (586–606, 674–694,
  // 762–800) where the page's cream showed through as white bars — and
  // where the title's oven glow survived into the game.
  ctx.fillStyle = s.ground;
  ctx.fillRect(0, LANES[0] - 34, VIEW_W, VIEW_H - (LANES[0] - 34));
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = s.band[i];
    ctx.fillRect(0, LANES[i] - 34, VIEW_W, 68);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, LANES[i] + 30, VIEW_W, 4);
  }
  if (stage === 2) {
    // Kitchen tile floor: vertical seams and alternating tints over
    // the ground, so the kitchen floor is not the farm's dirt. The
    // floor scrolls at 0.5x — a fixed floor reads as a treadmill
    // while everything else moves. Extra columns cover the edges.
    const fShift = (cam * 0.5) % 80;
    const tShift = (cam * 0.5) % 160;
    for (let x = -80; x < VIEW_W + 80; x += 80) {
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(x - fShift, LANES[0] - 34, 3, VIEW_H - (LANES[0] - 34));
    }
    for (let x = -160; x < VIEW_W + 160; x += 160) {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(x - tShift, LANES[0] - 34, 80, VIEW_H - (LANES[0] - 34));
    }
  }
  // Stage gate arches at 600m, 1400m, 2200m.
  for (const gate of [600, 1400, 2200]) {
    const gx = gate * PX_PER_M - cam;
    if (gx > -160 && gx < VIEW_W + 160) drawGate(ctx, gx, gate);
  }
  // Falling leaves (ambient, deterministic from the seeded list).
  ctx.fillStyle = 'rgba(214,120,40,0.85)';
  for (const lf of G.leaves) {
    const lx = (lf.x - cam * lf.par + G.time * lf.drift) % (VIEW_W + 80) - 40;
    const ly = 60 + ((lf.y + G.time * lf.fall) % 460);
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(lf.rot + G.time * lf.spin);
    ctx.fillRect(-7, -4, 14, 8); ctx.restore();
  }
}

function cloud(ctx, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, 7); ctx.arc(x + 30, y - 10, 30, 0, 7); ctx.arc(x + 62, y, 24, 0, 7);
  ctx.fill();
}

function drawGate(ctx, gx, gate) {
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(gx - 8, 380, 16, 180);
  ctx.fillRect(gx + 140, 380, 16, 180);
  ctx.fillRect(gx - 8, 380, 164, 22);
  ctx.fillStyle = '#f7e8c8';
  ctx.font = 'bold 22px Georgia'; ctx.textAlign = 'center';
  const label = gate === 600 ? 'THE BARN' : gate === 1400 ? 'THE KITCHEN' : 'THE FOREST';
  ctx.fillText(label, gx + 74, 410);
  ctx.textAlign = 'left';
}
