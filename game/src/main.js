// main.js — the game loop, the mode machine, and the render order.
import { VIEW_W, VIEW_H, LANES, PX_PER_M, FINISH_M, stageAt, mulberry32 } from './util.js';
import { Input } from './input.js';
import { Sound } from './sound.js';
import { createTurkey, updateTurkey, hurtTurkey } from './turkey.js';
import { createFarmer, updateFarmer, sendFarmerToGate, farmerScreenX } from './farmer.js';
import { createField, seedField, updateField, collideField } from './hazards.js';
import { drawBackground } from './scenery.js';
import { drawTurkey, drawFarmer, drawItem, drawPickup, drawCover, drawFloats } from './draw.js';
import { drawHud, drawTitle, drawPause, drawEnd, clickButton } from './hud.js';
import { applyShot } from './shots.js';

function loadBest() {
  try { return Number(localStorage.getItem('turkey-run-best') || 0) || 0; } catch { return 0; }
}
function saveBest(v) {
  try { localStorage.setItem('turkey-run-best', String(v)); } catch { /* storage may be off; the run still counts */ }
}

export function createGame(seed) {
  const leafRng = mulberry32(seed);
  const G = {
    seed, mode: 'title', shotName: null,
    time: 0, runTime: 0, dist: 0, score: 0, corn: 0, feathers: 0, lives: 3,
    stage: 0, gap: 26, best: loadBest(), shake: 0, lastHurt: null, newBest: false,
    turkey: createTurkey(), farmer: createFarmer(),
    field: createField(seed), leafRng,
    leaves: [], floats: [], banner: null, ui: {},
    sound: new Sound(), input: null,
    prevCorn: 0, prevFeathers: 0,
  };
  for (let i = 0; i < 26; i++) {
    G.leaves.push({ x: leafRng() * 1400, y: leafRng() * 460, par: 0.2 + leafRng() * 0.6, drift: 8 + leafRng() * 14, fall: 14 + leafRng() * 22, rot: leafRng() * 6, spin: (leafRng() - 0.5) * 0.6 });
  }
  seedField(G.field, mulberry32);
  return G;
}

export function resetRun(G) {
  G.dist = 0; G.score = 0; G.corn = 0; G.feathers = 0; G.lives = 3;
  G.stage = 0; G.runTime = 0; G.gap = 26; G.shake = 0; G.banner = null; G.floats = [];
  G.lastHurt = null; G.newBest = false;
  G.turkey = createTurkey();
  G.farmer = createFarmer();
  G.field = createField(G.seed);
  seedField(G.field, mulberry32);
  G.prevCorn = 0; G.prevFeathers = 0;
}

function setBanner(G, text) { G.banner = { text, t: 1.6 }; }

function update(G, dt, input) {
  const sound = G.sound;
  if (G.mode === 'title') {
    for (const c of input.takeClicks()) {
      const b = clickButton(G, c);
      if (b === 'start') { resetRun(G); G.mode = 'playing'; setBanner(G, 'HOLD → TO SPRINT'); sound.gobble(); }
      else if (b === 'mute') { /* toggled */ }
    }
    if (input.pressed('m')) { input.consume('m'); G.sound.muted = !G.sound.muted; }
    if (input.pressed(' ')) { resetRun(G); G.mode = 'playing'; setBanner(G, 'HOLD → TO SPRINT'); sound.gobble(); }
    return;
  }
  if (G.mode === 'paused') {
    if (input.pressed('p', 'Escape')) { input.consume('p', 'Escape'); G.mode = 'playing'; }
    if (input.pressed('r')) { input.consume('r'); resetRun(G); G.mode = 'playing'; }
    if (input.pressed('m')) { input.consume('m'); G.mode = 'title'; }
    for (const c of input.takeClicks()) {
      const b = clickButton(G, c);
      if (b === 'resume') G.mode = 'playing';
      else if (b === 'restart') { resetRun(G); G.mode = 'playing'; }
      else if (b === 'quit') G.mode = 'title';
    }
    return;
  }
  if (G.mode === 'caught' || G.mode === 'escaped') {
    if (input.pressed('r')) { input.consume('r'); resetRun(G); G.mode = 'playing'; }
    if (input.pressed('m')) { input.consume('m'); G.mode = 'title'; }
    for (const c of input.takeClicks()) {
      const b = clickButton(G, c);
      if (b === 'again') { resetRun(G); G.mode = 'playing'; }
      else if (b === 'mute') { /* toggled */ }
    }
    return;
  }
  if (G.mode !== 'playing') return;

  if (input.pressed('p', 'Escape')) { input.consume('p', 'Escape'); G.mode = 'paused'; return; }
  if (input.pressed('m')) { input.consume('m'); G.sound.muted = !G.sound.muted; }
  for (const c of input.takeClicks()) if (clickButton(G, c) === 'mute') { /* toggled */ }

  G.time += dt; G.runTime += dt;
  sound.musicTick(G);
  const speed = updateTurkey(G, dt, input, sound);
  G.dist += (speed * dt) / PX_PER_M;
  G.shake = Math.max(0, G.shake - dt);
  // Stage gates: the farmer runs ahead to block the door.
  const newStage = stageAt(G.dist);
  if (newStage !== G.stage) {
    G.stage = newStage;
    if (newStage === 1) { sendFarmerToGate(G); setBanner(G, 'THE BARN — the farmer blocks the door!'); }
    if (newStage === 2) { sendFarmerToGate(G); setBanner(G, 'THE KITCHEN — run! The oven is hot!'); }
  }
  G.gap = updateFarmer(G, dt, sound);
  updateField(G, dt, sound);
  // The farmer catches the turkey only when he is right behind it in the
  // same lane. Ahead of it, in another lane, or while the turkey dashes
  // through him, there is no catch — so DASH PAST and lane changes work.
  const sameLane = G.farmer.lane === G.turkey.lane;
  if (G.gap >= 0 && G.gap < 1.1 && sameLane && !G.turkey.hidden && G.turkey.invuln <= 0 && G.turkey.dashT <= 0) {
    hurtTurkey(G, sound, 'farmer');
    setBanner(G, 'Caught! One life lost!');
  }
  for (const m of collideField(G, sound)) setBanner(G, m);
  // Score popups on pickups.
  if (G.corn > G.prevCorn) { G.floats.push({ x: G.turkey.x, y: LANES[G.turkey.lane] - 70, text: '+10', color: '#f1c40f', life: 0.9 }); G.prevCorn = G.corn; }
  if (G.feathers > G.prevFeathers) { G.floats.push({ x: G.turkey.x, y: LANES[G.turkey.lane] - 70, text: '+50', color: '#f39c12', life: 0.9 }); G.prevFeathers = G.feathers; }
  G.score = Math.floor(G.dist) * 2 + G.corn * 10 + G.feathers * 50;
  if (G.banner) G.banner.t -= dt;
  for (const f of G.floats) { f.life -= dt; f.y -= 34 * dt; }
  G.floats = G.floats.filter((f) => f.life > 0);
  // End conditions.
  if (G.dist >= FINISH_M) {
    G.dist = FINISH_M;
    G.mode = 'escaped';
    G.newBest = G.score > G.best;
    G.best = Math.max(G.best, G.score); saveBest(G.best);
    sound.win();
  } else if (G.lives <= 0) {
    G.mode = 'caught';
    G.newBest = G.score > G.best;
    G.best = Math.max(G.best, G.score); saveBest(G.best);
    sound.lose();
  }
}

function render(G, ctx) {
  ctx.save();
  if (G.shake > 0) ctx.translate((Math.random() - 0.5) * 10 * G.shake, (Math.random() - 0.5) * 8 * G.shake);
  drawBackground(ctx, G);
  for (const c of G.field.covers) drawCover(ctx, c, G.stage);
  for (const p of G.field.pickups) drawPickup(ctx, p, G.time);
  for (const it of G.field.items) drawItem(ctx, it, G.time, G.stage);
  G.farmer.sx = farmerScreenX(G);
  drawTurkey(ctx, G);
  drawFarmer(ctx, G);
  drawFloats(ctx, G.floats);
  ctx.restore();
  if (G.mode === 'title') { drawTitle(ctx, G); return; }
  drawHud(ctx, G);
  if (G.mode === 'paused') drawPause(ctx, G);
  if (G.mode === 'caught' || G.mode === 'escaped') drawEnd(ctx, G);
}

export function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const seed = parseInt(params.get('seed') || '1', 10) || 1;
  const shot = params.get('shot');
  const G = createGame(seed);
  G.input = new Input(canvas);
  G.input.onGesture(() => G.sound.unlock());
  window.__turkeyRun = G;
  const status = document.getElementById('status');
  const setStatus = () => {
    if (!status) return;
    status.textContent = G.mode === 'playing'
      ? `Running: ${Math.floor(G.dist)} m, score ${G.score}, ${G.lives} lives.`
      : G.mode === 'title' ? 'Turkey Run: title screen. Press Space to start.'
      : G.mode === 'escaped' ? `Escaped! Final score ${G.score}.`
      : G.mode === 'caught' ? `Caught! Final score ${G.score}.`
      : 'Paused.';
  };
  if (shot) {
    applyShot(G, shot);
    render(G, ctx);
    setStatus();
    window.__shotReady = true;
    document.title = 'shot:' + shot;
    return;
  }
  let last = performance.now();
  let acc = 0;
  const step = 1 / 60;
  function frame(now) {
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= step) { update(G, step, G.input); acc -= step; }
    G.input.endFrame();
    render(G, ctx);
    setStatus();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
