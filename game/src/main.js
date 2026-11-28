// main.js — the game loop, the mode machine, and the render order.
import { VIEW_W, VIEW_H, LANES, PX_PER_M, FINISH_M, stageAt, mulberry32 } from './util.js';
import { Input } from './input.js';
import { Sound } from './sound.js';
import { createTurkey, updateTurkey, hurtTurkey } from './turkey.js';
import { createFarmer, updateFarmer, sendFarmerToGate, farmerScreenX, onTurkeyHidden } from './farmer.js';
import { createField, seedField, updateField, collideField } from './hazards.js';
import { drawBackground } from './scenery.js';
import { drawTurkey, drawFarmer, drawItem, drawPickup, drawCover, drawFloats, drawGateMark } from './draw.js';
import { drawHud, drawTitle, drawPause, drawEnd, clickButton } from './hud.js';
import { applyShot } from './shots.js';

function loadBest() {
  try { return Number(localStorage.getItem('turkey-run-best') || 0) || 0; } catch { return 0; }
}
function saveBest(v) {
  try { localStorage.setItem('turkey-run-best', String(v)); } catch { /* storage may be off; the run still counts */ }
}
function loadBestDist() {
  try { return Number(localStorage.getItem('turkey-run-best-dist') || 0) || 0; } catch { return 0; }
}
function saveBestDist(v) {
  try { localStorage.setItem('turkey-run-best-dist', String(v)); } catch { /* storage may be off */ }
}

// The title screen's key art pose: the turkey centre-bottom in lane 2,
// the farmer behind it with his cleaver, the oven glowing on the right
// (drawn by drawTitleArt). This is only the title display — resetRun
// puts the turkey back at the real start (lane 1) when a run begins.
function setTitlePose(G) {
  G.turkey.lane = 2; G.turkey.x = 560; G.turkey.yOff = 0; G.turkey.vy = 0;
  G.turkey.onGround = true; G.turkey.hidden = false; G.turkey.runPhase = 1.2;
  G.farmer.wx = -180; G.farmer.mode = 'chase'; G.farmer.lane = 2; G.farmer.step = 0.4;
  G.gap = 26;
}

export function createGame(seed) {
  const leafRng = mulberry32(seed);
  const G = {
    seed, mode: 'title', shotName: null, seedFixed: false,
    time: 0, runTime: 0, dist: 0, score: 0, corn: 0, feathers: 0, lives: 4, bonus: 0,
    stage: 0, gap: 26, best: loadBest(), bestDist: loadBestDist(), shake: 0, lastHurt: null, newBest: false,
    nextGate: 600, gateClean: false, hideExtends: 0,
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
  setTitlePose(G);
  return G;
}

export function resetRun(G) {
  // A fresh course every run, unless a seed was fixed on the URL
  // (?seed= is for deterministic tests and screenshots).
  if (!G.seedFixed) G.seed = 1 + Math.floor(Math.random() * 99999);
  G.dist = 0; G.score = 0; G.corn = 0; G.feathers = 0; G.lives = 4; G.bonus = 0;
  G.stage = 0; G.runTime = 0; G.gap = 26; G.shake = 0; G.banner = null; G.floats = [];
  G.lastHurt = null; G.newBest = false; G.nextGate = 600; G.gateClean = false; G.hideExtends = 0;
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
    // M is mute everywhere now; Q goes back to the title.
    if (input.pressed('m')) { input.consume('m'); G.sound.muted = !G.sound.muted; }
    if (input.pressed('q')) { input.consume('q'); G.mode = 'title'; setTitlePose(G); }
    for (const c of input.takeClicks()) {
      const b = clickButton(G, c);
      if (b === 'resume') G.mode = 'playing';
      else if (b === 'restart') { resetRun(G); G.mode = 'playing'; }
      else if (b === 'quit') { G.mode = 'title'; setTitlePose(G); }
    }
    return;
  }
  if (G.mode === 'caught' || G.mode === 'escaped') {
    if (input.pressed('r')) { input.consume('r'); resetRun(G); G.mode = 'playing'; }
    if (input.pressed('m')) { input.consume('m'); G.sound.muted = !G.sound.muted; }
    if (input.pressed('q')) { input.consume('q'); G.mode = 'title'; setTitlePose(G); }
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
  if (input.pressed('r')) { input.consume('r'); resetRun(G); return; }
  for (const c of input.takeClicks()) if (clickButton(G, c) === 'mute') { /* toggled */ }

  G.time += dt; G.runTime += dt;
  sound.musicTick(G);
  const prevLane = G.turkey.lane;
  const prevDashT = G.turkey.dashT;
  const speed = updateTurkey(G, dt, input, sound);
  G.dist += (speed * dt) / PX_PER_M;
  G.shake = Math.max(0, G.shake - dt);
  // A dash or a lane change during a guard disqualifies the clean pass.
  if (G.farmer.mode === 'guard' && (G.turkey.lane !== prevLane || (G.turkey.dashT > 0 && prevDashT <= 0))) G.gateClean = false;
  // Gate events: 40 m before each gate the farmer runs to the door and
  // stands guard for 3.0 s, visible the whole way in. The lane is fixed
  // when the guard starts, so switching lanes before the gate leaves
  // it open — and slowing down to wait him out passes clean.
  if (G.nextGate && G.dist >= G.nextGate - 40) {
    const gate = G.nextGate;
    G.nextGate = gate === 600 ? 1400 : null;
    G.gateClean = true;
    sendFarmerToGate(G, gate);
    setBanner(G, gate === 600 ? 'THE BARN — the farmer blocks the door!' : 'THE KITCHEN — run! The oven is hot!');
  }
  const newStage = stageAt(G.dist);
  if (newStage !== G.stage) {
    G.stage = newStage;
    // Clean pass: the gate is crossed after the guard gave up, without
    // dashing or switching lanes while he stood there.
    if ((newStage === 1 || newStage === 2) && G.gateClean && G.farmer.mode !== 'guard') {
      G.bonus += 200;
      G.floats.push({ x: G.turkey.x, y: LANES[G.turkey.lane] - 70, text: '+200 CLEAN PASS', color: '#f1c40f', life: 1.2 });
      setBanner(G, 'Clean pass! +200');
    }
    G.gateClean = false;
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
  G.score = Math.floor(G.dist) * 2 + G.corn * 10 + G.feathers * 50 + G.bonus;
  if (G.banner) G.banner.t -= dt;
  for (const f of G.floats) { f.life -= dt; f.y -= 34 * dt; }
  G.floats = G.floats.filter((f) => f.life > 0);
  // End conditions.
  if (G.dist >= FINISH_M) {
    G.dist = FINISH_M;
    G.mode = 'escaped';
    G.newBest = G.score > G.best;
    if (G.newBest) { G.best = G.score; G.bestDist = G.dist; saveBest(G.best); saveBestDist(G.bestDist); }
    sound.win();
  } else if (G.lives <= 0) {
    G.mode = 'caught';
    G.newBest = G.score > G.best;
    if (G.newBest) { G.best = G.score; G.bestDist = G.dist; saveBest(G.best); saveBestDist(G.bestDist); }
    sound.lose();
  }
}

function render(G, ctx) {
  // Clear the whole frame first, so no title glow or menu art can
  // survive into the next screen through an unpainted strip.
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  if (G.shake > 0) ctx.translate((Math.random() - 0.5) * 10 * G.shake, (Math.random() - 0.5) * 8 * G.shake);
  drawBackground(ctx, G);
  // The display stage (forest from 2,100 m) decides the props, so the
  // forest shows stumps and logs, not kitchen cabinets.
  const dispStage = G.dist >= 2100 ? 3 : G.stage;
  for (const c of G.field.covers) drawCover(ctx, c, dispStage);
  for (const p of G.field.pickups) drawPickup(ctx, p, G.time);
  for (const it of G.field.items) drawItem(ctx, it, G.time, dispStage);
  G.farmer.sx = farmerScreenX(G);
  drawGateMark(ctx, G);
  drawTurkey(ctx, G);
  drawFarmer(ctx, G);
  drawFloats(ctx, G.floats);
  ctx.restore();
  if (G.mode === 'title') { drawTitle(ctx, G); return; }
  // Caught / escaped show only the end panel — the HUD (score, hearts,
  // farmer badge) would argue with it.
  if (G.mode === 'caught' || G.mode === 'escaped') { drawEnd(ctx, G); return; }
  drawHud(ctx, G);
  if (G.mode === 'paused') drawPause(ctx, G);
}

export function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const seed = parseInt(params.get('seed') || '1', 10) || 1;
  const shot = params.get('shot');
  const G = createGame(seed);
  G.seedFixed = params.has('seed');
  G.input = new Input(canvas);
  G.input.onGesture(() => G.sound.unlock());
  window.__turkeyRun = G;
  const status = document.getElementById('status');
  const setStatus = () => {
    if (!status) return;
    status.textContent = G.mode === 'playing'
      ? `Running: ${Math.floor(G.dist)} m, score ${G.score}, ${G.lives} ${G.lives === 1 ? 'life' : 'lives'}.`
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
