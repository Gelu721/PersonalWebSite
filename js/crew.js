// The construction crew: small hard-hat robots drawn on a fixed canvas over the page.
// Each frame the Builder hands over a list of jobs (trace an outline, paint a panel, carry a chip,
// laser-cut a heading, lift a floor...). Robots take the nearest job, fly there with a spring,
// lock on while working, and perch on finished cards when there is nothing to do.
//
// Chaos: robots have moods and physical bodies. Fast collisions knock them spinning ("BONK!"),
// make them angry and give them a grudge. A chaos director stages random incidents every few
// seconds (pestering, arguments, naps, zoomies, fumbles, glitches, grudge chases). A robot that
// gets knocked off its job really stalls that part of the build until it is back.

const HATS = ['#ffbe2e', '#ff8a3d', '#b6f24a', '#ff6b5b', '#5ee1ff', '#ffd84d', '#f4efe3'];
const INK = '#0b1830';
const BODY = '#eef3fb';
const CYAN = '#5ee1ff';
const AMBER = '#ffbe2e';
const RED = '#ff5c4d';
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Tuning knobs for the chaos. */
const CHAOS = {
  firstAt: 6,            // seconds after load before the first incident
  every: [4.5, 9],       // seconds between incidents
  bonkSpeed: 380,        // relative speed (px/s) that turns a touch into a collision
  radius: 22,            // body size for collisions
  bonkGap: 0.7,          // minimum seconds between two bonks anywhere on screen
  moodDecay: 0.07,       // anger lost per second
};

export class Crew {
  constructor(canvas, { names, talk }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.talk = talk;
    this.lang = 'en';
    this.t = 0;
    this.particles = [];
    this.mouse = { x: -999, y: -999 };
    this.announced = new Set();
    this.pokes = [];
    this.nextChaos = CHAOS.firstAt;
    this.pendingWake = null;
    this.lastBonk = -1;
    this.resize();
    const count = innerWidth < 640 ? 5 : names.length;
    this.bots = names.slice(0, count).map((name, i) => ({
      name, i, hat: HATS[i % HATS.length],
      x: innerWidth + 40 + i * 34, y: -50 - i * 26, vx: 0, vy: 0, rvx: 0, rvy: 0,
      task: null, perch: null, perchUntil: 0, attached: false, key: '',
      phase: Math.random() * 10, blinkAt: rand(1, 4), spin: 0, bubble: null, cheer: 0,
      // chaos state
      mood: 0, rival: null, stun: 0, tumble: 0, tumbleV: 0, bonkCd: 0,
      glitchUntil: 0, sleepUntil: 0, blockedUntil: 0, script: null,
    }));
    addEventListener('resize', () => this.resize());
    addEventListener('pointermove', (e) => {
      this.mouse.x = e.clientX; this.mouse.y = e.clientY;
      document.documentElement.classList.toggle('bot-hover', !!this.hit(e.clientX, e.clientY));
    }, { passive: true });
    addEventListener('click', (e) => {
      const bot = this.hit(e.clientX, e.clientY);
      if (!bot) return;
      e.preventDefault();
      e.stopPropagation();
      this.poke(bot);
    }, true);
  }

  resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.dpr = dpr;
    this.w = innerWidth; this.h = innerHeight;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.scale = this.w < 640 ? 0.85 : 1;
  }

  hit(x, y) {
    if (document.documentElement.dataset.motion === 'off') return null;
    const r = 18 * this.scale;
    return this.bots.find((b) => Math.hypot(b.x - x, b.y - y) < r) || null;
  }

  /** One speech bubble at a time keeps the chatter readable. */
  say(bot, text, dur = 2.6) {
    if (!bot || !text) return;
    for (const b of this.bots) b.bubble = null;
    bot.bubble = { text, until: this.t + dur, born: this.t };
  }
  tr(v) { return v[this.lang] ?? v.en; }
  line(key) { return pick(this.tr(this.talk[key])); }

  sleeping(b) { return this.t < b.sleepUntil; }
  glitching(b) { return this.t < b.glitchUntil; }
  onScreen(b) { return b.x > 10 && b.x < this.w - 10 && b.y > 70 && b.y < this.h - 10; }
  /** Free to be pulled into an incident. */
  idle(b) { return !b.task && !b.script && b.stun <= 0 && !this.sleeping(b) && !this.glitching(b) && this.onScreen(b); }

  poke(bot) {
    const now = this.t;
    this.pokes = this.pokes.filter((p) => now - p < 1.4);
    this.pokes.push(now);
    bot.spin = 1;
    bot.vy -= 260;
    if (this.sleeping(bot)) { bot.sleepUntil = 0; this.say(bot, this.line('woken')); return; }
    this.burst(bot.x, bot.y, 8, 'heart');
    bot.mood = Math.min(1, bot.mood + 0.12);
    const text = this.pokes.length >= 3 ? this.tr(this.talk.dizzy)
      : bot.mood > 0.6 ? this.line('pokeAngry')
      : `${bot.name}: ${this.line('poke')}`;
    this.say(bot, text, 2.4);
  }

  /** Units whose robot is knocked out, glitching or being pestered: the builder pauses them. */
  stalledUnits() {
    const set = new Set();
    for (const b of this.bots) {
      if (!b.task) continue;
      if (b.stun > 0 || this.glitching(b) || this.t < b.blockedUntil) {
        const m = /^[uf]\d+/.exec(b.task.id);
        if (m) set.add(m[0]);
      }
    }
    return set;
  }

  /* ---------- events from the builder ---------- */
  event(type, rect, extra) {
    if (type === 'land' && rect) {
      for (let k = 0; k < 26; k++) this.particles.push(dust(rand(rect.left, rect.right), rect.bottom + 2));
      for (let k = 0; k < 10; k++) this.particles.push(spark(rand(rect.left, rect.right), rect.bottom, -1));
      if (extra && (extra.i === 0 || Math.random() < 0.45)) {
        const near = this.nearest(rect.left + rect.width / 2, rect.top);
        this.say(near, this.line('landed'), 1.8);
      }
    } else if (type === 'final' && rect) {
      for (let k = 0; k < 160; k++) this.particles.push(confetti(rand(rect.left, rect.right), rect.top + rand(-20, 30)));
      const near = this.nearest(rect.left + rect.width / 2, rect.top);
      this.say(near, this.tr(this.talk.done), 3.2);
      this.bots.forEach((b, i) => { b.cheer = this.t + 2.2 + i * 0.1; b.mood = 0; b.sleepUntil = 0; });
    } else if (type === 'complete-skip') {
      for (let k = 0; k < 120; k++) this.particles.push(confetti(rand(0, this.w), rand(-40, this.h * 0.3)));
    }
  }

  nearest(x, y, filter = () => true) {
    let best = null, bd = Infinity;
    for (const b of this.bots) {
      if (!filter(b)) continue;
      const d = Math.hypot(b.x - x, b.y - y);
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }

  burst(x, y, n, kind) { for (let k = 0; k < n; k++) this.particles.push(kind === 'heart' ? heart(x, y) : spark(x, y)); }

  announce(sec) {
    if (!sec || this.announced.has(sec) || !this.talk.sections[sec]) return;
    this.announced.add(sec);
    const worker = this.bots.find((b) => b.task && b.task.sec === sec) || this.bots.find((b) => this.onScreen(b));
    this.say(worker, this.tr(this.talk.sections[sec]), 2.8);
  }

  reset() {
    this.announced.clear();
    this.particles.length = 0;
    this.nextChaos = this.t + CHAOS.firstAt;
    this.pendingWake = null;
    for (const b of this.bots) {
      Object.assign(b, { mood: 0, rival: null, stun: 0, tumble: 0, script: null, sleepUntil: 0, glitchUntil: 0, blockedUntil: 0 });
    }
  }

  /* ---------- per frame ---------- */
  frame(dt, tasks, perches) {
    this.t += dt;
    this.chaos(dt);
    this.assign(tasks);
    this.move(dt, perches);
    this.collide();
    this.emit(dt);
    this.draw();
  }

  assign(tasks) {
    const byId = new Map(tasks.map((t) => [t.id, t]));
    const taken = new Set();
    for (const b of this.bots) {
      if (b.task && byId.has(b.task.id) && !taken.has(b.task.id)) { b.task = byId.get(b.task.id); taken.add(b.task.id); }
      else b.task = null;
    }
    const open = tasks.filter((t) => !taken.has(t.id)).sort((a, c) => (a.low ? 1 : 0) - (c.low ? 1 : 0));
    for (const t of open) {
      let best = null, bd = Infinity;
      for (const b of this.bots) {
        // Robots busy with drama, asleep or knocked out don't pick up new work.
        if (b.task || b.script || b.stun > 0 || this.sleeping(b)) continue;
        const d = Math.hypot(b.x - t.bx, b.y - t.by);
        if (d < bd) { bd = d; best = b; }
      }
      if (!best) break;
      best.task = t;
      best.perch = null;
    }
  }

  /** Where a robot rests when it has nothing to do: its perch, or the parking column. */
  restPoint(b, perches) {
    const s = this.scale;
    if (b.perch) {
      const r = b.perch.el.getBoundingClientRect();
      return { x: r.left + b.perch.fx * r.width, y: r.top - 13 * s, key: 'p' + b.perch.id };
    }
    return { x: this.w - 30 * s, y: 110 + b.i * 46 * s + Math.sin(this.t * 1.3 + b.i) * 6, key: 'park' };
  }

  move(dt, perches) {
    const W = this.w, H = this.h;
    const ids = new Set(perches.map((p) => p.id));
    for (const b of this.bots) {
      const px = b.x, py = b.y;
      let tx, ty, key, omega = b.task ? 13 : 7;

      if (b.script && this.t > b.script.until) { const end = b.script.end; b.script = null; end?.(); }
      if (b.script) {
        b.script.step?.(this.t);
        const p = b.script.target();
        tx = p.x; ty = p.y; key = 's' + b.script.kind; omega = b.script.omega || 9;
      } else if (b.task) {
        tx = b.task.bx; ty = b.task.by; key = b.task.id;
      } else {
        const keepPerch = this.sleeping(b) && b.perch && ids.has(b.perch.id);
        if (!keepPerch && (!b.perch || !ids.has(b.perch.id) || this.t > b.perchUntil)) {
          const used = new Set(this.bots.filter((o) => o !== b && o.perch).map((o) => o.perch.id));
          const free = perches.filter((p) => !used.has(p.id));
          const list = free.length ? free : perches;
          b.perch = list.length ? { ...pick(list), fx: rand(0.12, 0.88) } : null;
          b.perchUntil = this.t + rand(7, 16);
        }
        const r = this.restPoint(b, perches);
        tx = r.x; ty = r.y; key = r.key;
      }
      tx = clamp(tx, 16, W - 16);
      ty = clamp(ty, -60, H + 60);
      if (key !== b.key) { b.key = key; b.attached = false; }

      if (b.stun > 0) {
        // Knocked out: no control, a bit of gravity, tumbling.
        b.stun -= dt;
        b.attached = false;
        b.vy += 700 * dt;
        b.vx *= 0.97; b.vy *= 0.97;
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.tumble += b.tumbleV * dt;
        b.x = clamp(b.x, 10, W - 10);
        b.y = Math.min(b.y, H - 14);
      } else {
        b.tumble *= 0.82;
        const dx = tx - b.x, dy = ty - b.y;
        if (b.attached && b.spin <= 0) {
          b.x = tx; b.y = ty; b.vx *= 0.8; b.vy *= 0.8;
        } else {
          b.vx += (omega * omega * dx - 2 * omega * b.vx) * dt;
          b.vy += (omega * omega * dy - 2 * omega * b.vy) * dt;
          const sp = Math.hypot(b.vx, b.vy), max = 1700;
          if (sp > max) { b.vx *= max / sp; b.vy *= max / sp; }
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (!b.script && Math.hypot(tx - b.x, ty - b.y) < 2.5 && sp < 120) b.attached = true;
        }
      }
      b.standing = b.attached && (!b.task ? !!b.perch : b.task.perch);
      if (b.spin > 0) b.spin = Math.max(0, b.spin - dt * 1.6);
      if (this.t > b.blinkAt + 0.14) b.blinkAt = this.t + rand(2, 5);
      b.mood = Math.max(0, b.mood - CHAOS.moodDecay * dt);
      b.rvx = (b.x - px) / Math.max(dt, 1e-3);
      b.rvy = (b.y - py) / Math.max(dt, 1e-3);
    }
  }

  /* ---------- bodies: soft pushes and collisions ---------- */
  collide() {
    const R = CHAOS.radius * this.scale;
    const bots = this.bots;
    for (let i = 0; i < bots.length; i++) {
      for (let j = i + 1; j < bots.length; j++) {
        const a = bots[i], b = bots[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d >= R) continue;
        if (d < 0.01) { dx = 1; dy = 0; } else { dx /= d; dy /= d; }
        const workA = a.attached && a.task, workB = b.attached && b.task;
        const rel = Math.hypot(a.rvx - b.rvx, a.rvy - b.rvy);
        // Keep pile-ups short: one bonk at a time crew-wide, and a robot already tumbling only
        // sometimes takes the next one down with it.
        const tumbling = a.stun > 0 || b.stun > 0;
        const canBonk = this.t > this.lastBonk + CHAOS.bonkGap && (!tumbling || Math.random() < 0.35);
        if (rel > CHAOS.bonkSpeed && !(workA && workB) && canBonk && this.t > a.bonkCd && this.t > b.bonkCd) {
          this.bonk(a, b, dx, dy, rel);
          continue;
        }
        // Gentle shoulder-to-shoulder push for anyone not locked onto a job.
        const ma = a.attached ? 0 : 1, mb = b.attached ? 0 : 1;
        if (!ma && !mb) continue;
        const o = (R - d) / (ma + mb);
        a.x -= dx * o * ma; a.y -= dy * o * ma;
        b.x += dx * o * mb; b.y += dy * o * mb;
      }
    }
  }

  bonk(a, b, nx, ny, rel) {
    const t = this.t;
    this.lastBonk = t;
    a.bonkCd = b.bonkCd = t + 1.8;
    const imp = clamp(rel * 0.7, 280, 650);
    a.vx -= nx * imp; a.vy -= ny * imp + 120;
    b.vx += nx * imp; b.vy += ny * imp - 120;
    for (const r of [a, b]) {
      r.stun = rand(0.45, 0.85);
      r.tumbleV = rand(9, 16) * (Math.random() < 0.5 ? -1 : 1);
      r.attached = false;
      r.mood = Math.min(1, r.mood + 0.38);
      r.script = null;
    }
    a.rival = b; b.rival = a;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    for (let k = 0; k < 10; k++) this.particles.push(spark(mx, my));
    this.particles.push(pow(mx, my - 16, pick(this.talk.pow)));
    // Whoever was asleep wakes up grumpy; otherwise the angrier one complains.
    const sleeper = [a, b].find((r) => this.sleeping(r));
    if (sleeper) {
      sleeper.sleepUntil = 0;
      const waker = sleeper === a ? b : a;
      this.say(sleeper, this.line('woken'), 2.2);
      this.particles.push(pow(sleeper.x, sleeper.y - 30, ''));
      setTimeout(() => this.say(waker, this.line('wake'), 2), 900);
      return;
    }
    const victim = a.mood >= b.mood ? a : b;
    this.say(victim, victim.mood > 0.75 ? this.line('furious') : this.line('hit'), 2);
  }

  shove(from, to) {
    const dx = to.x - from.x || 1, dy = to.y - from.y;
    const d = Math.hypot(dx, dy) || 1;
    to.vx = (dx / d) * 520; to.vy = (dy / d) * 300 - 220;
    to.stun = 0.75; to.tumbleV = rand(10, 16) * Math.sign(dx);
    to.attached = false; to.script = null;
    to.mood = Math.min(1, to.mood + 0.3); to.rival = from;
    from.bonkCd = to.bonkCd = this.t + 1;
    this.particles.push(pow((from.x + to.x) / 2, (from.y + to.y) / 2 - 14, 'POW!'));
  }

  /* ---------- the chaos director ---------- */
  chaos() {
    const t = this.t;
    if (this.pendingWake && t > this.pendingWake.at) {
      const { sleeper } = this.pendingWake;
      this.pendingWake = null;
      const waker = this.nearest(sleeper.x, sleeper.y, (b) => b !== sleeper && this.idle(b));
      if (waker && this.sleeping(sleeper)) {
        waker.task = null; waker.perch = null;
        waker.script = {
          kind: 'wake', until: t + 2.5, omega: 16,
          target: () => ({ x: sleeper.x, y: sleeper.y }),
          // Arrived too gently to bonk? A shake will do.
          end: () => {
            if (!this.sleeping(sleeper)) return;
            sleeper.sleepUntil = 0;
            sleeper.mood = Math.min(1, sleeper.mood + 0.3);
            this.say(waker, this.line('wake'), 1.6);
            setTimeout(() => this.say(sleeper, this.line('woken'), 2), 900);
          },
        };
      }
    }
    if (t < this.nextChaos) return;
    this.nextChaos = t + rand(...CHAOS.every);

    const idle = this.bots.filter((b) => this.idle(b));
    const workers = this.bots.filter((b) => b.task && b.attached && b.stun <= 0 && !b.script && this.onScreen(b));
    const perched = idle.filter((b) => b.perch && b.attached);
    const grudges = idle.filter((b) => b.mood > 0.3 && b.rival && b.rival.stun <= 0 && this.onScreen(b.rival));

    const options = [];
    if (idle.length && workers.length) options.push([3, () => this.pester(pick(idle), pick(workers))]);
    if (idle.length >= 2) options.push([2.2, () => { const a = pick(idle); this.argue(a, pick(idle.filter((b) => b !== a))); }]);
    if (idle.length) options.push([1.2, () => this.zoomies(pick(idle))]);
    if (workers.length) options.push([1.8, () => this.fumble(pick(workers))]);
    if (idle.length || workers.length) options.push([1, () => this.glitch(pick([...idle, ...workers]))]);
    if (perched.length && idle.length >= 2 && !this.pendingWake) options.push([1.4, () => this.nap(pick(perched))]);
    if (grudges.length) options.push([2.5, () => this.chase(pick(grudges))]);
    if (!options.length) return;

    let r = Math.random() * options.reduce((s, o) => s + o[0], 0);
    for (const [w, run] of options) { if ((r -= w) <= 0) { run(); return; } }
  }

  /** An idle robot hovers in a worker's face until the worker shoves it away. The job stalls meanwhile. */
  pester(p, w) {
    const t0 = this.t;
    let annoyed = false;
    p.perch = null;
    this.say(p, pick(this.tr(this.talk.pester.ask)));
    p.script = {
      kind: 'pester', until: t0 + 3.2, omega: 10,
      target: () => ({ x: w.x + (p.x < w.x ? -24 : 24) * this.scale, y: w.y - 4 + Math.sin(this.t * 9) * 3 }),
      step: (t) => {
        if (!annoyed && t > t0 + 1.4) {
          annoyed = true;
          w.mood = Math.min(1, w.mood + 0.4);
          w.blockedUntil = t0 + 3.2;
          this.say(w, pick(this.tr(this.talk.pester.annoyed)));
        }
      },
      end: () => {
        this.shove(w, p);
        setTimeout(() => this.say(p, pick(this.tr(this.talk.pester.rude))), 350);
      },
    };
  }

  /** Two idle robots argue (tabs vs spaces…) and it ends in a shove. */
  argue(a, b) {
    const t0 = this.t;
    const [l1, l2] = this.line('argue');
    const [l3, l4] = this.line('escalate');
    const script = [[0.6, a, l1], [1.7, b, l2], [2.8, a, l3], [3.7, b, l4]];
    let said = 0;
    a.perch = null;
    const anchor = { x: b.x, y: b.y };
    b.script = {
      kind: 'argue', until: t0 + 4.6, omega: 9,
      target: () => (b.perch ? this.restPoint(b) : anchor),
    };
    a.script = {
      kind: 'argue', until: t0 + 4.6, omega: 9,
      target: () => ({ x: b.x + (a.x < b.x ? -27 : 27) * this.scale, y: b.y - 2 }),
      step: (t) => {
        while (said < script.length && t > t0 + script[said][0]) {
          const [, who, text] = script[said++];
          who.mood = Math.min(1, who.mood + 0.22);
          this.say(who, text, 1.2);
        }
      },
      end: () => {
        const [winner, loser] = Math.random() < 0.5 ? [a, b] : [b, a];
        b.script = null;
        this.shove(winner, loser);
        setTimeout(() => this.say(winner, this.line('shove'), 1.6), 300);
      },
    };
  }

  /** A robot does fast laps around the screen and probably hits someone. */
  zoomies(b) {
    const t0 = this.t, dir = Math.random() < 0.5 ? 1 : -1;
    b.perch = null;
    this.say(b, this.line('zoom'), 1.6);
    b.script = {
      kind: 'zoom', until: t0 + 2.8, omega: 7,
      target: () => {
        const a = (this.t - t0) * 3.2 * dir;
        return { x: this.w / 2 + Math.cos(a) * this.w * 0.36, y: this.h * 0.52 + Math.sin(a) * this.h * 0.26 };
      },
    };
  }

  /** A worker slips off its job for a moment. */
  fumble(b) {
    b.stun = 0.7;
    b.vy = 260; b.vx = rand(-120, 120);
    b.tumbleV = rand(-12, 12);
    b.attached = false;
    this.say(b, this.line('fumble'), 1.6);
  }

  /** Short circuit: sparks, X eyes, jitter. Its job stalls while it reboots. */
  glitch(b) {
    b.glitchUntil = this.t + 1.4;
    this.burst(b.x, b.y, 14);
    this.say(b, this.line('glitch'), 1.6);
  }

  /** A perched robot dozes off; a colleague soon comes to wake it, rather forcefully. */
  nap(b) {
    b.sleepUntil = this.t + 9;
    this.pendingWake = { sleeper: b, at: this.t + rand(2.5, 4) };
  }

  /** Holding a grudge: fly at the rival. */
  chase(b) {
    const r = b.rival;
    b.perch = null;
    this.say(b, this.line('chase'), 1.5);
    b.script = { kind: 'chase', until: this.t + 2.2, omega: 15, target: () => ({ x: r.x, y: r.y }) };
  }

  /* ---------- particles ---------- */
  emit(dt) {
    for (const b of this.bots) {
      if (b.mood > 0.7 && Math.random() < dt * 9) this.particles.push(steam(b.x + rand(-9, 9) * this.scale, b.y - 16 * this.scale));
      if (this.sleeping(b) && Math.random() < dt * 1.6) this.particles.push(zzz(b.x + 8, b.y - 18));
      if (this.glitching(b) && Math.random() < dt * 25) this.particles.push(spark(b.x + rand(-8, 8), b.y + rand(-8, 8), 0, pick([CYAN, AMBER])));
      const t = b.task;
      if (!t || !b.attached) continue;
      if (t.type === 'laser' && Math.random() < dt * 60) this.particles.push(spark(t.x, rand(t.top, t.bottom)));
      else if (t.type === 'weld' && Math.random() < dt * 50) this.particles.push(spark(t.x, t.y));
      else if (t.type === 'trace' && Math.random() < dt * 14) this.particles.push(spark(t.x, t.y, 0, CYAN));
      else if (t.type === 'print' && Math.random() < dt * 8) this.particles.push(spark(t.x, t.bottom, 0, CYAN));
    }
    const g = 900;
    this.particles = this.particles.filter((p) => {
      p.life -= dt;
      if (p.life <= 0) return false;
      p.vy += (p.g ?? g) * dt;
      p.vx *= p.drag ?? 1; p.vy *= p.drag ?? 1;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.rot !== undefined) p.rot += p.vr * dt;
      return p.y < this.h + 40;
    });
    if (this.particles.length > 600) this.particles.splice(0, this.particles.length - 600);
  }

  /* ---------- drawing ---------- */
  draw() {
    const c = this.ctx, s = this.scale;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.w, this.h);

    for (const b of this.bots) {
      if (b.task && b.stun <= 0 && !this.glitching(b) && Math.hypot(b.x - b.task.bx, b.y - b.task.by) < 90) this.drawTool(b, b.task);
    }
    for (const p of this.particles) drawParticle(c, p);
    for (const b of this.bots) this.drawBot(b, s);
    for (const b of this.bots) if (b.bubble) this.drawBubble(b, s);
  }

  drawTool(b, t) {
    const c = this.ctx, hx = b.x, hy = b.y + 8 * this.scale;
    c.save();
    c.lineCap = 'round';
    switch (t.type) {
      case 'trace': {
        line(c, hx, hy, t.x, t.y, 'rgba(94,225,255,0.55)', 1.2);
        glow(c, t.x, t.y, 9, 'rgba(94,225,255,0.9)');
        break;
      }
      case 'paint': {
        const top = t.top + 5, bot = t.bottom - 5, x = t.x + 1;
        c.fillStyle = 'rgba(255,190,46,0.18)';
        c.fillRect(x - 10, top, 10, bot - top);
        roundRect(c, x - 3, top, 8, bot - top, 4);
        c.fillStyle = AMBER; c.fill();
        c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.55)';
        c.fillRect(x - 1, top + 4, 1.5, Math.max(0, bot - top - 8));
        line(c, hx + 6, b.y + 2, x + 1, top + 2, INK, 2);
        break;
      }
      case 'laser':
      case 'print': {
        const color = t.type === 'laser' ? 'rgba(255,214,120,0.95)' : 'rgba(94,225,255,0.75)';
        line(c, hx, hy, t.x, t.bottom, color, t.type === 'laser' ? 2 : 1.3);
        if (t.type === 'laser') line(c, t.x, t.top, t.x, t.bottom, 'rgba(255,240,200,0.9)', 1);
        glow(c, t.x, t.bottom, t.type === 'laser' ? 12 : 7, color);
        break;
      }
      case 'carry':
      case 'lift': {
        line(c, hx, hy, t.x, t.y - 4, INK, t.type === 'lift' ? 2 : 1.4);
        line(c, hx, hy, t.x, t.y - 4, 'rgba(221,233,255,0.6)', t.type === 'lift' ? 0.8 : 0.6);
        c.strokeStyle = '#c9d6ea'; c.lineWidth = 2;
        c.beginPath(); c.arc(t.x, t.y - 1, 3.2, Math.PI * 1.1, Math.PI * 2.4); c.stroke();
        break;
      }
      case 'rappel': {
        line(c, t.x, t.ropeTop, b.x, b.y - 6, 'rgba(221,233,255,0.75)', 1.2);
        glow(c, t.x, t.y, 10, 'rgba(255,190,46,0.9)');
        break;
      }
      case 'weld': {
        const f = 4 + Math.random() * 4;
        glow(c, t.x, t.y, 10 + f, 'rgba(160,220,255,0.95)');
        line(c, hx - 4, hy, t.x, t.y, '#7c8aa3', 3);
        break;
      }
    }
    c.restore();
  }

  drawBot(b, s) {
    const c = this.ctx, t = this.t;
    const asleep = this.sleeping(b), glitch = this.glitching(b), stunned = b.stun > 0;
    const hovering = !b.standing;
    const cheering = b.cheer > t;
    const angry = b.mood > 0.45 && !asleep;
    const bob = hovering ? Math.sin(t * 6 + b.phase) * 1.6 : asleep ? Math.sin(t * 1.5) * 0.6 : 0;
    const hop = cheering ? -Math.abs(Math.sin(t * 9 + b.i)) * 10 : 0;
    const shake = glitch ? 2.5 : b.mood > 0.75 ? 1.1 : 0;
    c.save();
    c.translate(b.x + rand(-shake, shake), b.y + bob + hop + rand(-shake, shake) * 0.6);
    c.scale(s, s);
    let rot = hovering && !stunned ? clamp(b.vx / 1400, -0.35, 0.35) : 0;
    if (b.spin > 0) rot += (1 - b.spin) * Math.PI * 2;
    rot += b.tumble;
    if (asleep) rot += 0.18;
    c.rotate(rot);

    // shadow-ish glow so robots read on any background
    c.fillStyle = b.mood > 0.75 ? 'rgba(255,60,40,0.22)' : 'rgba(5,12,26,0.35)';
    c.beginPath(); c.ellipse(1.5, 2, 13, 13, 0, 0, Math.PI * 2); c.fill();

    // rotor (stalls when knocked out)
    if (hovering) {
      line(c, 0, -17, 0, -21, INK, 1.6);
      const spread = stunned ? 8 : 6 + Math.abs(Math.sin(t * 38 + b.phase)) * 9;
      c.fillStyle = 'rgba(221,233,255,0.55)';
      c.beginPath(); c.ellipse(0, -21.5, spread, stunned ? 1.2 : 1.8, stunned ? t * 4 : 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = INK; c.beginPath(); c.arc(0, -21.5, 1.6, 0, Math.PI * 2); c.fill();
    }

    // legs
    c.strokeStyle = INK; c.lineWidth = 2; c.lineCap = 'round';
    if (b.standing) {
      const walk = b.task && b.task.type === 'paint' ? Math.sin(t * 16) * 2.5 : 0;
      const stomp = angry && !b.task ? Math.abs(Math.sin(t * 14)) * 2 : 0;
      const dangle = !b.task && !angry ? Math.sin(t * 2 + b.phase) * 1.2 : 0;
      line(c, -5, 8, -5 + walk + dangle, 14 - stomp, INK, 2);
      line(c, 5, 8, 5 - walk - dangle, 14, INK, 2);
      c.fillStyle = INK;
      c.fillRect(-7.5 + walk + dangle, 13 - stomp, 4.5, 2.4);
      c.fillRect(3 - walk - dangle, 13, 4.5, 2.4);
    } else {
      const flail = stunned ? Math.sin(t * 30) * 3 : 0;
      line(c, -4, 8, -4.5 - flail, 11.5, INK, 2);
      line(c, 4, 8, 4.5 + flail, 11.5, INK, 2);
    }

    // body
    roundRect(c, -11, -8, 22, 17, 5);
    c.fillStyle = BODY; c.fill();
    c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
    // visor
    roundRect(c, -8, -4.5, 16, 8.5, 3);
    c.fillStyle = b.mood > 0.75 ? '#3a1018' : INK; c.fill();

    // eyes
    const eyeColor = glitch ? pick([CYAN, AMBER, RED, '#fff']) : b.mood > 0.6 ? RED : cheering ? AMBER : CYAN;
    c.strokeStyle = eyeColor; c.fillStyle = eyeColor; c.lineWidth = 1.4;
    if (asleep) {
      line(c, -5.5, 0.5, -1.8, 0.5, CYAN, 1.3);
      line(c, 1.8, 0.5, 5.5, 0.5, CYAN, 1.3);
    } else if (glitch) {
      for (const ox of [-3.6, 3.6]) { line(c, ox - 1.6, -1.6, ox + 1.6, 1.8, eyeColor, 1.3); line(c, ox + 1.6, -1.6, ox - 1.6, 1.8, eyeColor, 1.3); }
    } else if (stunned) {
      for (const ox of [-3.6, 3.6]) { c.beginPath(); c.arc(ox, 0, 1.8, t * 12, t * 12 + Math.PI * 1.5); c.stroke(); }
    } else if (cheering) {
      c.beginPath(); c.moveTo(-5.5, 1); c.lineTo(-3.5, -1.5); c.lineTo(-1.5, 1); c.stroke();
      c.beginPath(); c.moveTo(1.5, 1); c.lineTo(3.5, -1.5); c.lineTo(5.5, 1); c.stroke();
    } else {
      const lookX = b.task ? b.task.x : b.script ? b.x + b.vx : this.mouse.x;
      const lookY = b.task ? (b.task.y ?? b.task.bottom ?? b.y) : b.script ? b.y + b.vy : this.mouse.y;
      const ang = Math.atan2(lookY - b.y, lookX - b.x);
      const ex = Math.cos(ang) * 1.6, ey = Math.sin(ang) * 1;
      const blink = t > b.blinkAt && t < b.blinkAt + 0.14;
      const eh = blink ? 0.8 : angry ? 2.4 : 3.6;
      c.fillRect(-5.2 + ex, -1.8 + ey - eh / 2 + 1.8 + (angry ? 0.6 : 0), 3, eh);
      c.fillRect(2.2 + ex, -1.8 + ey - eh / 2 + 1.8 + (angry ? 0.6 : 0), 3, eh);
    }
    // angry brows
    if (angry && !stunned && !glitch) {
      line(c, -6.4, -3.6, -2, -1.9, RED, 1.5);
      line(c, 6.4, -3.6, 2, -1.9, RED, 1.5);
    }
    // cheek rivets
    c.fillStyle = b.mood > 0.6 ? '#ff8a7a' : '#9fb0c9';
    c.beginPath(); c.arc(-8.2, 6, 0.9, 0, Math.PI * 2); c.arc(8.2, 6, 0.9, 0, Math.PI * 2); c.fill();

    // hard hat (sits crooked after a hit)
    c.save();
    c.rotate(stunned ? Math.sin(t * 20) * 0.25 : 0);
    c.beginPath(); c.arc(0, -8, 10, Math.PI, 0); c.closePath();
    c.fillStyle = b.hat; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
    roundRect(c, -13, -9.5, 26, 3.4, 1.7);
    c.fillStyle = b.hat; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.fillRect(-1, -17, 2, 7);
    c.restore();

    c.restore();

    // orbiting stars after a hit
    if (stunned) {
      c.save();
      c.fillStyle = '#ffd84d';
      c.font = `${10 * s}px sans-serif`;
      c.textAlign = 'center';
      for (let k = 0; k < 3; k++) {
        const a = t * 7 + (k * Math.PI * 2) / 3;
        c.fillText('★', b.x + Math.cos(a) * 14 * s, b.y - 22 * s + Math.sin(a) * 4 * s);
      }
      c.restore();
    }
  }

  drawBubble(b, s) {
    const c = this.ctx, bub = b.bubble;
    if (this.t > bub.until) { b.bubble = null; return; }
    const age = this.t - bub.born, left = bub.until - this.t;
    const a = Math.min(1, age * 6, left * 4);
    const angry = b.mood > 0.6;
    c.save();
    c.globalAlpha = a;
    c.font = `${angry ? 700 : 500} 12px "JetBrains Mono", monospace`;
    const w = c.measureText(bub.text).width + 18, h = 26;
    let x = b.x - w / 2;
    x = Math.max(8, Math.min(this.w - w - 8, x));
    let y = b.y - 34 * s - h - (1 - a) * 6;
    if (y < 64) y = b.y + 24 * s;
    if (angry) { x += rand(-1, 1); y += rand(-1, 1); }
    roundRect(c, x, y, w, h, 8);
    c.fillStyle = angry ? '#ffe3dc' : '#f4efe3'; c.fill();
    c.lineWidth = angry ? 2 : 1.5; c.strokeStyle = angry ? '#b3261e' : INK; c.stroke();
    const tailX = Math.max(x + 10, Math.min(x + w - 10, b.x));
    c.beginPath();
    if (y < b.y) { c.moveTo(tailX - 5, y + h - 0.5); c.lineTo(tailX, y + h + 6); c.lineTo(tailX + 5, y + h - 0.5); }
    else { c.moveTo(tailX - 5, y + 0.5); c.lineTo(tailX, y - 6); c.lineTo(tailX + 5, y + 0.5); }
    c.fill(); c.stroke();
    c.fillStyle = angry ? '#7a1610' : INK; c.textBaseline = 'middle';
    c.fillText(bub.text, x + 9, y + h / 2 + 0.5);
    c.restore();
  }
}

/* ---------- helpers ---------- */
function line(c, x1, y1, x2, y2, color, width) {
  c.strokeStyle = color; c.lineWidth = width;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function spark(x, y, up = 0, color) {
  const a = up < 0 ? rand(-Math.PI * 0.95, -Math.PI * 0.05) : rand(-Math.PI, 0);
  const v = rand(120, 380);
  return { kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.25, 0.55), max: 0.55, color: color || pick(['#ffd36b', '#ffbe2e', '#fff3c4', '#ff9a3d']) };
}
function dust(x, y) {
  return { kind: 'dust', x, y, vx: rand(-60, 60), vy: rand(-70, -10), g: -20, drag: 0.96, life: rand(0.5, 1), max: 1, r: rand(3, 8) };
}
function steam(x, y) {
  return { kind: 'dust', x, y, vx: rand(-25, 25), vy: rand(-90, -50), g: -30, drag: 0.97, life: rand(0.4, 0.7), max: 0.7, r: rand(2, 4) };
}
function zzz(x, y) {
  return { kind: 'text', text: 'z', x, y, vx: rand(10, 25), vy: -28, g: 0, drag: 1, life: 1.6, max: 1.6, size: rand(9, 13), color: '#cfe3ff' };
}
function pow(x, y, text) {
  return { kind: 'pow', text: text || '!', x, y, vx: 0, vy: -40, g: 0, drag: 0.96, life: 0.9, max: 0.9, rot: rand(-0.3, 0.3), vr: 0 };
}
function confetti(x, y) {
  return { kind: 'confetti', x, y, vx: rand(-260, 260), vy: rand(-620, -200), g: 520, drag: 0.985, life: rand(2, 3.4), max: 3.4, rot: rand(0, 6), vr: rand(-12, 12), color: pick(['#ffbe2e', '#5ee1ff', '#4fe3a5', '#ff6b5b', '#f4efe3', '#ff8a3d']), w: rand(5, 9), h: rand(3, 5) };
}
function heart(x, y) {
  return { kind: 'heart', x: x + rand(-8, 8), y: y - 10, vx: rand(-40, 40), vy: rand(-140, -60), g: -40, drag: 0.98, life: rand(0.7, 1.1), max: 1.1 };
}
function drawParticle(c, p) {
  const a = Math.max(0, Math.min(1, p.life / (p.max * 0.6)));
  c.globalAlpha = a;
  if (p.kind === 'spark') {
    c.strokeStyle = p.color; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.025, p.y - p.vy * 0.025); c.stroke();
  } else if (p.kind === 'dust') {
    c.fillStyle = 'rgba(200,214,236,0.35)';
    c.beginPath(); c.arc(p.x, p.y, p.r * (1.6 - a * 0.6), 0, Math.PI * 2); c.fill();
  } else if (p.kind === 'confetti') {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
    c.fillStyle = p.color; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 1.3)) + 1);
    c.restore();
  } else if (p.kind === 'heart') {
    c.fillStyle = '#ff6b8a';
    c.font = '13px sans-serif';
    c.fillText('♥', p.x, p.y);
  } else if (p.kind === 'text') {
    c.fillStyle = p.color;
    c.font = `600 ${p.size}px "JetBrains Mono", monospace`;
    c.fillText(p.text, p.x, p.y);
  } else if (p.kind === 'pow') {
    const pop = 1 + Math.max(0, (p.life - p.max + 0.15) / 0.15) * 0.5;
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(pop, pop);
    c.font = '800 15px "Space Grotesk", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = INK;
    c.strokeText(p.text, 0, 0);
    c.fillStyle = '#ffd84d'; c.fillText(p.text, 0, 0);
    c.restore();
  }
  c.globalAlpha = 1;
}
