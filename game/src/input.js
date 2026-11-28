// input.js — keyboard, mouse and touch. Tracks held keys and one-frame edges,
// and reports clicks as canvas coordinates for the menu buttons.
export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.edges = new Set();
    this.clicks = [];
    this.gestureFns = [];
    this.canvas = canvas;
    addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (!e.repeat) this.edges.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      this.held.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      this.gestureFns.forEach((f) => f());
    });
    addEventListener('keyup', (e) => {
      this.held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * (canvas.width / r.width);
      const y = (e.clientY - r.top) * (canvas.height / r.height);
      this.clicks.push({ x, y });
      this.gestureFns.forEach((f) => f());
    });
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      const r = canvas.getBoundingClientRect();
      this.clicks.push({ x: (t.clientX - r.left) * (canvas.width / r.width), y: (t.clientY - r.top) * (canvas.height / r.height) });
      this.gestureFns.forEach((f) => f());
    }, { passive: false });
  }
  onGesture(fn) { this.gestureFns.push(fn); }
  down(...keys) { return keys.some((k) => this.held.has(k)); }
  pressed(...keys) { return keys.some((k) => this.edges.has(k)); }
  // Drop keys from the edge set once a transition has used them, so a
  // frame that runs two update steps cannot fire the same keypress twice
  // (pause then instantly resume, or mute twice).
  consume(...keys) { for (const k of keys) this.edges.delete(k); }
  takeClicks() { const c = this.clicks; this.clicks = []; return c; }
  endFrame() { this.edges.clear(); }
}
export function inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
