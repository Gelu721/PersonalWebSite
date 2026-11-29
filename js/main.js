import { render } from './render.js';
import { Builder } from './build.js';
import { Crew } from './crew.js';
import { profile, ui, crewTalk } from './data.js';

const html = document.documentElement;
const $ = (sel) => document.querySelector(sel);
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
const files = { hero: 'hero.html', about: 'about.md', stack: 'stack.yml', experience: 'experience.cs', education: 'education.json', contact: 'deploy.sh' };

let lang = html.lang === 'ro' ? 'ro' : 'en';
const motionOn = () => html.dataset.motion !== 'off';
const t = (v) => v[lang];

let builder;
const crew = new Crew($('#crew'), { names: crewTalk.names, talk: crewTalk });
crew.lang = lang;

/* ---------- render ---------- */
function mount({ keepProgress = false } = {}) {
  const wasDone = builder && builder.progress() >= 0.999;
  const parts = render(lang);
  $('#nav').innerHTML = parts.nav;
  $('#app').innerHTML = parts.main;
  $('#footer').innerHTML = parts.footer;
  document.title = `${profile.name} · Full Stack Developer`;

  builder = new Builder($('#app'), { onEvent: (type, rect, extra) => crew.event(type, rect, extra) });
  if (!motionOn() || wasDone) builder.skip();
  else if (keepProgress) {
    builder.t0 = performance.now() - 1e6; // hero timers already ran
    builder.update(0, { instant: true });
  } else builder.update(0);

  wire();
  startRoles();
}

function wire() {
  $('#buildPill').addEventListener('click', () => {
    if (builder.progress() >= 0.999) return;
    builder.skip();
    crew.event('complete-skip');
  });
  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'en' ? 'ro' : 'en';
    html.lang = lang;
    crew.lang = lang;
    store.set('lang', lang);
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
    mount({ keepProgress: true });
  });
  $('#rebuildBtn').addEventListener('click', () => {
    if (!motionOn()) setMotion(true);
    scrollTo({ top: 0, behavior: 'instant' });
    builder.reset();
    crew.reset();
    builder.update(0);
  });
  const mb = $('#motionBtn');
  const label = () => (mb.textContent = (motionOn() ? '◉ ' : '○ ') + (motionOn() ? mb.dataset.on : mb.dataset.off));
  label();
  mb.addEventListener('click', () => { setMotion(!motionOn()); label(); });
  const copy = $('#copyBtn');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(profile.email); } catch { return; }
    const span = copy.querySelector('span');
    const old = span.textContent;
    span.textContent = copy.dataset.copied;
    setTimeout(() => (span.textContent = old), 1600);
  });
}

function setMotion(on) {
  html.dataset.motion = on ? 'on' : 'off';
  store.set('motion', on ? 'on' : 'off');
  if (!on) builder.skip();
}

/* ---------- the rotating role line ---------- */
let roleToken = 0;
function startRoles() {
  const token = ++roleToken;
  const el = $('#roleText');
  const roles = t(profile.roles);
  let i = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    await wait(3200);
    while (token === roleToken) {
      i = (i + 1) % roles.length;
      if (!motionOn()) { el.textContent = roles[i]; await wait(2800); continue; }
      while (el.textContent.length && token === roleToken) { el.textContent = el.textContent.slice(0, -1); await wait(28); }
      for (const ch of roles[i]) { if (token !== roleToken) return; el.textContent += ch; await wait(55); }
      await wait(2200);
    }
  })();
}

/* ---------- build status pill ---------- */
let lastPill = '';
let blockedUntil = 0;
function updatePill(stalled) {
  const pill = $('#buildPill');
  if (!pill) return;
  const pct = builder.progress();
  const sec = builder.activeSection();
  const done = pct >= 0.999;
  // Crew drama paused part of the build: say so (held for a moment so it doesn't flicker).
  if (stalled && stalled.size) blockedUntil = performance.now() + 1200;
  const blocked = !done && performance.now() < blockedUntil;
  const text = done ? t(ui.build.done)
    : blocked ? t(ui.build.blocked)
    : sec ? `${t(ui.build.building)} ${files[sec] || ''}` : t(ui.build.idle);
  const pctText = `${Math.floor(pct * 100)}%`;
  const key = text + pctText + done;
  if (key === lastPill) return;
  lastPill = key;
  pill.classList.toggle('done', done);
  pill.classList.toggle('blocked', blocked);
  pill.querySelector('.pill-text').textContent = text;
  pill.querySelector('.pill-pct').textContent = pctText;
  pill.style.setProperty('--pct', pct.toFixed(3));
  pill.title = done ? t(ui.build.done) : t(ui.nav.skip);
}

/* ---------- loop ---------- */
let last = performance.now();
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const stalled = motionOn() ? crew.stalledUnits() : null;
  const tasks = builder.update(dt, { stalled });
  if (motionOn()) {
    crew.frame(dt, tasks, builder.perches());
    crew.announce(builder.activeSection());
  }
  updatePill(stalled);
  requestAnimationFrame(tick);
}

mount();
requestAnimationFrame(tick);

/** Handy from the browser console: (await import('./js/main.js')).debug.crew.argue(...) */
export const debug = { crew, get builder() { return builder; } };
