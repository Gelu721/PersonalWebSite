// The build engine. Every build unit has a progress value d in [0, 1]:
//   card    : 0 → .30 trace the outline, .22 → .58 paint the panel, .42 → .97 bring the pieces in
//   group   : pieces only
//   heading : laser cut from left to right
//   girder  : the experience timeline grows downward
// Progress follows the scroll position, only ever moves forward (a ratchet) and is rate limited,
// so the crew is always seen doing the work, even after a jump.
// The skills tower is special: the page never stops scrolling. Once the tower is in view the crew
// lowers its 8 floors in on a timer, ground floor first, while the visitor keeps reading.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (v, a, b) => clamp((v - a) / (b - a));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t) => {
  const c1 = 1.5, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const RATE = { card: 1.15, group: 1.4, heading: 1.5, girder: 2.5 };
/** Tower timing: a new floor starts every FLOOR_STEP seconds and takes FLOOR_DUR to come down. */
const FLOOR_STEP = 0.36, FLOOR_DUR = 0.55;
const SVGNS = 'http://www.w3.org/2000/svg';

export class Builder {
  constructor(root, { onEvent = () => {} } = {}) {
    this.root = root;
    this.onEvent = onEvent;
    this.t0 = performance.now();
    this.units = [];
    this.floors = [];
    this.towerStart = null; // seconds (builder time) when the crew started the tower
    this.finalFired = false;
    this.completeFired = false;
    this.collect();
  }

  collect() {
    this.units = [...this.root.querySelectorAll('[data-kind]')].map((el, i) => {
      const kind = el.dataset.kind;
      const auto = el.dataset.auto ? el.dataset.auto.split(',').map(Number) : null;
      const u = { i, el, kind, auto, sec: el.dataset.sec || el.closest('[data-sec]')?.dataset.sec || '', d: 0, target: 0, last: -1, final: !!el.dataset.final };
      if (kind === 'card') {
        const skin = document.createElement('div');
        skin.className = 'bu-skin';
        const svg = document.createElementNS(SVGNS, 'svg');
        svg.setAttribute('class', 'bu-outline');
        svg.setAttribute('aria-hidden', 'true');
        const rect = document.createElementNS(SVGNS, 'rect');
        rect.setAttribute('pathLength', '1');
        svg.appendChild(rect);
        el.prepend(skin, svg);
        u.rectEl = rect;
        u.size = '';
      }
      u.pieces = [...el.querySelectorAll('[data-piece]')]
        .filter((p) => p.closest('[data-kind]') === el)
        .map((p) => ({ el: p, kind: p.dataset.piece, q: 0, last: -1 }));
      return u;
    });

    const stack = this.root.querySelector('.stack');
    this.tower = stack?.querySelector('.tower');
    if (stack) {
      const list = [...stack.querySelectorAll('.floor')].sort((a, b) => a.dataset.floor - b.dataset.floor);
      const roof = stack.querySelector('.tower-roof');
      if (roof) list.push(roof);
      this.floors = list.map((el, i) => ({
        i, el, body: el.querySelector('.floor-body, .roof-body'),
        roof: el === roof, q: 0, target: 0, d: 0, last: -1, landed: false,
      }));
    }
  }

  now() { return (performance.now() - this.t0) / 1000; }

  skip() {
    for (const u of this.units) { u.target = u.d = 1; }
    for (const f of this.floors) { f.d = 1; f.landed = true; }
    this.update(0);
  }

  reset() {
    this.t0 = performance.now();
    for (const u of this.units) { u.target = u.d = 0; u.last = -1; u.pieces.forEach((p) => (p.last = -1)); }
    for (const f of this.floors) { f.d = 0; f.last = -1; f.landed = false; }
    this.towerStart = null;
    this.finalFired = this.completeFired = false;
  }

  /** Advance every unit by dt seconds and apply the visuals. Returns the crew's job list. */
  /** `stalled`: unit keys ('u12', 'f3') whose robot was knocked off the job; they pause until it's back. */
  update(dt, { instant = false, stalled = null } = {}) {
    this.stalled = stalled;
    const vh = innerHeight, vw = innerWidth;
    const t = this.now();
    const tasks = [];

    // Read every rect first, then write styles, so the browser lays out once per frame, not once per unit.
    for (const u of this.units) u.r = u.el.getBoundingClientRect();
    for (const f of this.floors) f.wr = f.el.getBoundingClientRect();
    const towerRect = this.tower ? this.tower.getBoundingClientRect() : null;

    for (const u of this.units) {
      const r = u.r;
      let p;
      if (u.auto) p = seg(t, u.auto[0], u.auto[0] + u.auto[1]);
      else if (u.kind === 'girder') p = (vh * 0.72 - r.top) / Math.max(1, r.height);
      else if (u.kind === 'heading') p = (vh * 0.92 - r.top) / (vh * 0.32);
      else p = (vh * 0.95 - r.top) / (vh * 0.5);
      u.target = Math.max(u.target, clamp(p));
      if (r.bottom < 0) u.target = 1;
      if (instant || r.bottom < 0 || u.auto) u.d = u.target;
      else if (!stalled?.has(`u${u.i}`)) u.d = Math.min(u.target, u.d + RATE[u.kind] * dt);
      this.apply(u, r);
    }
    this.updateTower(dt, vh, instant, towerRect);

    // Jobs for the crew (reads only, after all writes).
    for (const u of this.units) {
      if (u.d > 0 && u.d < 1 && u.r.bottom > -40 && u.r.top < vh + 40) this.unitTasks(u, u.r, tasks);
    }
    this.towerTasks(vh, tasks);

    // Events: the final card and the whole site.
    const finalUnit = this.units.find((u) => u.final);
    if (finalUnit && finalUnit.d >= 1 && !this.finalFired) {
      this.finalFired = true;
      this.onEvent('final', finalUnit.r);
    }
    const pct = this.progress();
    if (pct >= 1 && !this.completeFired) { this.completeFired = true; this.onEvent('complete'); }
    return tasks;
  }

  apply(u, r) {
    const d = u.d;
    if (u.kind === 'card') {
      const size = `${r.width}x${r.height}`;
      if (size !== u.size) {
        u.size = size;
        u.rectEl.setAttribute('x', '0.8');
        u.rectEl.setAttribute('y', '0.8');
        u.rectEl.setAttribute('width', Math.max(0, r.width - 1.6));
        u.rectEl.setAttribute('height', Math.max(0, r.height - 1.6));
        u.rectEl.setAttribute('rx', '14');
      }
    }
    if (d === u.last) return;
    u.last = d;

    let c = d;
    if (u.kind === 'card') {
      const o = seg(d, 0, 0.3), pt = seg(d, 0.22, 0.58);
      c = seg(d, 0.42, 0.97);
      const s = u.el.style;
      s.setProperty('--plan', d >= 1 ? 0 : (1 - pt).toFixed(3));
      s.setProperty('--trace-o', o > 0 ? (1 - seg(pt, 0.55, 1)).toFixed(3) : 0);
      s.setProperty('--trace-off', (1 - o).toFixed(4));
      s.setProperty('--paint', pt.toFixed(4));
    } else if (u.kind === 'heading') {
      u.el.style.setProperty('--cut', seg(d, 0.12, 1).toFixed(4));
      u.el.style.setProperty('--ghost', (1 - seg(d, 0.92, 1)).toFixed(3));
    } else if (u.kind === 'girder') {
      u.el.style.setProperty('--grow', d.toFixed(4));
    }

    const n = u.pieces.length;
    if (n) {
      const w = clamp(2.4 / n, 0.16, 0.55);
      u.pieces.forEach((p, i) => {
        const start = n > 1 ? (i / (n - 1)) * (1 - w) : 0;
        const q = seg(c, start, start + w);
        p.q = q;
        if (q === p.last) return;
        p.last = q;
        const s = p.el.style;
        if (q >= 1) { s.opacity = ''; s.transform = ''; s.clipPath = ''; return; }
        if (p.kind === 'print') {
          s.opacity = q > 0 ? 1 : 0;
          s.clipPath = `inset(-4px ${((1 - q) * 100).toFixed(2)}% -4px 0)`;
        } else if (p.kind === 'grow') {
          s.transform = `scaleX(${easeOut(q).toFixed(4)})`;
        } else {
          s.opacity = clamp(q * 2.5).toFixed(3);
          s.transform = `translateY(${((1 - easeOutBack(q)) * -36).toFixed(2)}px)`;
        }
      });
    }
  }

  unitTasks(u, r, tasks) {
    const d = u.d;
    const id = `u${u.i}`;
    if (u.kind === 'card') {
      const o = seg(d, 0, 0.3), pt = seg(d, 0.22, 0.58);
      if (o > 0 && o < 1) {
        const pt2 = perimeterPoint(r, o);
        tasks.push({ id: id + 't', type: 'trace', sec: u.sec, x: pt2.x, y: pt2.y, bx: pt2.x + pt2.nx * 24, by: pt2.y + pt2.ny * 24 });
      }
      if (pt > 0 && pt < 1) {
        const x = r.left + pt * r.width;
        tasks.push({ id: id + 'p', type: 'paint', sec: u.sec, x, top: r.top, bottom: r.bottom, bx: x, by: r.top - 13, perch: true });
      }
      if (d > 0.93) tasks.push({ id: id + 'w', type: 'weld', sec: u.sec, x: r.right - 6, y: r.bottom - 6, bx: r.right + 14, by: r.bottom - 22, low: true });
    } else if (u.kind === 'heading') {
      const solid = u.el.firstElementChild.getBoundingClientRect();
      const cut = seg(d, 0.12, 1);
      if (cut > 0 && cut < 1) {
        const x = solid.left + cut * solid.width;
        tasks.push({ id: id + 'l', type: 'laser', sec: u.sec, x, top: solid.top, bottom: solid.bottom, bx: x, by: solid.top - 20 });
      }
    } else if (u.kind === 'girder') {
      const x = r.left + r.width / 2, y = r.top + d * r.height;
      tasks.push({ id: id + 'g', type: 'rappel', sec: u.sec, x, y, ropeTop: Math.max(r.top, -10), bx: x + 18, by: y - 6 });
    }
    for (let k = 0; k < u.pieces.length; k++) {
      const p = u.pieces[k];
      if (p.q <= 0 || p.q >= 1) continue;
      const pr = p.el.getBoundingClientRect();
      if (p.kind === 'drop') {
        const x = pr.left + Math.min(pr.width / 2, 60);
        tasks.push({ id: `${id}d${k}`, type: 'carry', sec: u.sec, x, y: pr.top, bx: x, by: pr.top - 24 });
      } else {
        const x = pr.left + p.q * pr.width;
        tasks.push({ id: `${id}r${k}`, type: 'print', sec: u.sec, x, top: pr.top, bottom: pr.bottom, bx: x, by: pr.top - 15 });
      }
    }
  }

  /**
   * The tower never holds the page. It starts once the visitor is well into it (its top past the
   * middle of the screen, or its ground line on screen), then floors come down on a timer,
   * ground first. Floors scrolled past are simply finished.
   */
  updateTower(dt, vh, instant, tr) {
    if (!this.floors.length || !tr) return;
    const t = this.now();
    if (this.towerStart === null && (tr.top < vh * 0.5 || tr.bottom < vh * 0.95)) {
      // After a language switch (instant) the tower should already be standing.
      this.towerStart = instant ? t - 1e3 : t;
    }
    // A lifter knocked off its cable pauses the whole tower clock.
    if (this.towerStart !== null && !instant && this.floors.some((f) => this.stalled?.has(`f${f.i}`))) this.towerStart += dt;
    const elapsed = this.towerStart === null ? -1 : t - this.towerStart;
    const drop = Math.min(260, vh * 0.32);
    for (const f of this.floors) {
      const wr = f.wr;
      let q = elapsed < 0 ? 0 : seg(elapsed, f.i * FLOOR_STEP, f.i * FLOOR_STEP + FLOOR_DUR);
      if (wr.bottom < 0) q = 1;
      f.d = Math.max(f.d, q);
      q = f.d;
      if (q === f.last) continue;
      f.last = q;
      const s = f.body.style;
      if (q >= 1) { s.transform = ''; s.opacity = ''; }
      else {
        s.transform = `translateY(${(-(1 - easeOut(q)) * drop).toFixed(1)}px)`;
        s.opacity = clamp(q * 4).toFixed(3);
      }
      f.el.style.setProperty('--ghost', q >= 1 ? 0 : 1);
      if (q >= 1 && !f.landed) {
        f.landed = true;
        if (!instant) this.onEvent('land', wr, f);
      }
    }
  }

  towerTasks(vh, tasks) {
    for (const f of this.floors) {
      const wr = f.wr;
      if (!(f.d > 0 && f.d < 1 && wr.top < vh && wr.bottom > -400)) continue;
      const br = f.body.getBoundingClientRect();
      const l = br.left + br.width * (f.roof ? 0.36 : 0.16), rr = br.left + br.width * (f.roof ? 0.64 : 0.84);
      tasks.push({ id: `f${f.i}a`, type: 'lift', sec: 'stack', x: l, y: br.top, bx: l, by: br.top - 40 });
      tasks.push({ id: `f${f.i}b`, type: 'lift', sec: 'stack', x: rr, y: br.top, bx: rr, by: br.top - 40 });
    }
  }

  /** Share of the site that is built, 0..1. */
  progress() {
    let sum = 0, n = 0;
    for (const u of this.units) { sum += u.d; n++; }
    for (const f of this.floors) { sum += f.d; n++; }
    return n ? sum / n : 1;
  }

  /** The section the crew is working on right now, if any. */
  activeSection() {
    const vh = innerHeight;
    const busyFloor = this.floors.find((f) => f.d > 0 && f.d < 1);
    if (busyFloor) return 'stack';
    const u = this.units.find((x) => x.d > 0 && x.d < 1 && x.r && x.r.top < vh && x.r.bottom > 0);
    return u ? u.sec : '';
  }

  /** Finished surfaces where idle robots can sit. */
  perches() {
    const vh = innerHeight, out = [];
    for (const u of this.units) {
      if (u.kind !== 'card' || u.d < 1 || !u.r) continue;
      if (u.r.top > 80 && u.r.top < vh - 30 && u.r.width > 90) out.push({ id: `u${u.i}`, el: u.el });
    }
    for (const f of this.floors) {
      if (f.d < 1 || f.roof) continue;
      const r = f.el.getBoundingClientRect();
      if (r.top > 80 && r.top < vh - 30) out.push({ id: `f${f.i}`, el: f.body });
    }
    return out;
  }
}

/** A point on a rectangle's outline at fraction t (clockwise from the top-left), plus its outward normal. */
function perimeterPoint(r, t) {
  const w = r.width, h = r.height, total = 2 * (w + h);
  let s = t * total;
  if (s < w) return { x: r.left + s, y: r.top, nx: 0, ny: -1 };
  s -= w;
  if (s < h) return { x: r.right, y: r.top + s, nx: 1, ny: 0 };
  s -= h;
  if (s < w) return { x: r.right - s, y: r.bottom, nx: 0, ny: 1 };
  s -= w;
  return { x: r.left, y: r.bottom - s, nx: -1, ny: 0 };
}
