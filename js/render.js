// Builds the page markup from data.js for one language.
// Build markers the engine reads:
//   .bu[data-kind=card|group]   a build unit (card gets a blueprint outline + paint, group only pieces)
//   .hd[data-kind=heading]      a heading the crew laser-cuts
//   [data-piece=print|drop|grow] parts of a unit that arrive one by one
//   [data-auto="delay,duration"] units that build on a timer (hero) instead of on scroll
//   [data-sec]                  which section a unit belongs to (crew chatter, build status)
import { profile, floors, toolbox, jobs, schools, volunteering, spokenLanguages, ui } from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const icons = {
  layers: '<path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="m2 13 10 5 10-5"/><path d="m2 17.5 10 5 10-5" opacity=".5"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  rocket: '<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2-.1-2.8-.8-.8-2.1-.9-2.9-.2Z"/><path d="M12 15 9 12a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2Z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.8 3.8Z"/>',
  cap: '<path d="M22 9 12 4 2 9l10 5 10-5Z"/><path d="M6 11.2V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.8M22 9v6"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
  car: '<path d="M5 17h14M6 17v2M18 17v2M3 13l2-6h14l2 6v4H3v-4Z"/><circle cx="7.5" cy="13.5" r=".5"/><circle cx="16.5" cy="13.5" r=".5"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  arrow: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.1-.4 6.4-1.5 6.4-7A5.4 5.4 0 0 0 20 4.8 5 5 0 0 0 19.9 1S18.7.6 16 2.5a13.4 13.4 0 0 0-7 0C6.3.6 5.1 1 5.1 1A5 5 0 0 0 5 4.8a5.4 5.4 0 0 0-1.5 3.7c0 5.4 3.3 6.6 6.4 7A3.4 3.4 0 0 0 9 18.1V22"/>',
  gitlab: '<path d="M12 21 3 13.5 5 4l3 7h8l3-7 2 9.5L12 21Z"/>',
};
export const icon = (name, cls = 'ic') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;

const locales = { en: 'en-GB', ro: 'ro-RO' };
function month(ym, lang) {
  const [y, m] = ym.split('-').map(Number);
  return new Intl.DateTimeFormat(locales[lang], { month: 'short', year: 'numeric' }).format(new Date(y, m - 1, 1));
}
/** Whole years and months from a 'YYYY-MM' start to an end month (or now), counting both ends. */
function durationParts(start, end, lang) {
  const [sy, sm] = start.split('-').map(Number);
  const now = new Date();
  const [ey, em] = end ? end.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
  const months = (ey - sy) * 12 + (em - sm) + 1;
  const y = Math.floor(months / 12), mo = months % 12;
  const w = lang === 'ro' ? { y: ['an', 'ani'], m: ['lună', 'luni'] } : { y: ['yr', 'yrs'], m: ['mo', 'mos'] };
  return [y && [y, w.y[y === 1 ? 0 : 1]], mo && [mo, w.m[mo === 1 ? 0 : 1]]].filter(Boolean);
}
function duration(start, end, lang) {
  return durationParts(start, end, lang).map(([n, unit]) => `${n} ${unit}`).join(' ');
}

export function render(lang) {
  const t = (v) => (v && typeof v === 'object' && lang in v ? v[lang] : v);
  const chips = (list, cls = 'chip') => list.map((c) => `<li class="${cls}" data-piece="drop">${esc(c)}</li>`).join('');
  const heading = (text, tag = 'h2', cls = '', auto = '') =>
    `<${tag} class="hd ${cls}" data-kind="heading"${auto ? ` data-auto="${auto}"` : ''}>` +
    `<span class="hd-solid">${text}</span><span class="hd-ghost" aria-hidden="true">${text}</span></${tag}>`;
  const secHead = (sec, extra = '') => `
    <header class="sec-head">
      <div class="bu" data-kind="group" data-sec="${sec}"><p class="kicker" data-piece="print">${esc(t(ui[sec].kicker))}</p></div>
      ${heading(esc(t(ui[sec].title)))}
      ${extra}
    </header>`;
  const socials = Object.entries(profile.links).filter(([, url]) => url);
  const otherLang = lang === 'en' ? 'ro' : 'en';

  /* ---------- nav ---------- */
  const nav = `
    <a class="brand" href="#top" aria-label="${esc(profile.name)}">
      <span class="brand-mark" aria-hidden="true">${profile.initials}</span>
      <span class="brand-name">${esc(profile.name)}</span>
    </a>
    <nav class="nav-links" aria-label="Sections">
      ${['about', 'stack', 'experience', 'education', 'contact'].map((s) => `<a href="#${s}">${esc(t(ui.nav[s]))}</a>`).join('')}
    </nav>
    <div class="nav-right">
      <button class="pill" id="buildPill" type="button" title="${esc(t(ui.nav.skip))}" aria-label="${esc(t(ui.nav.skip))}">
        <span class="pill-dot" aria-hidden="true"></span>
        <span class="pill-text">${esc(t(ui.build.idle))}</span>
        <span class="pill-pct">0%</span>
        <span class="pill-skip" aria-hidden="true">⏭</span>
        <span class="pill-bar" aria-hidden="true"><i></i></span>
      </button>
      <button class="lang" id="langBtn" type="button" title="${esc(t(ui.nav.langTitle))}" lang="${otherLang}">${esc(t(ui.nav.lang))}</button>
    </div>`;

  /* ---------- hero ---------- */
  const stats = ui.hero.stats
    .map((s, i) => `
      <div class="bu stat" data-kind="card" data-sec="hero" data-auto="${(1.5 + i * 0.3).toFixed(2)},1.1">
        <b data-piece="drop">${s.key === 'career'
          ? durationParts(profile.careerStart, null, lang).map(([n, unit]) => `${n}<small> ${esc(unit)}</small>`).join(' ')
          : esc(s.value)}</b>
        <span data-piece="print">${esc(t(s.label))}${s.key === 'career' ? ` ${esc(month(profile.careerStart, lang))}` : ''}</span>
      </div>`)
    .join('');
  const log = ui.hero.log // English in every language (see data.js)
    .map((line, i) => `<li data-piece="print" class="${i === 0 ? 'cmd' : line.startsWith('→') ? 'ok' : ''}">${esc(line)}</li>`)
    .join('');

  const hero = `
    <section class="hero" id="top" data-sec="hero">
      <div class="hero-grid">
        <div class="hero-main">
          <div class="bu" data-kind="group" data-sec="hero" data-auto="0.15,0.9">
            <p class="kicker" data-piece="print">${esc(t(ui.hero.kicker))}</p>
            <p class="hero-hi" data-piece="drop">${esc(t(ui.hero.hi))}</p>
          </div>
          ${heading(`Gelu<br />Cojocariu`, 'h1', 'hd-xl', '0.45,1.5')}
          <div class="bu" data-kind="group" data-sec="hero" data-auto="1.2,1.6">
            <p class="role" data-piece="drop"><span class="role-prompt">&gt;</span> <span id="roleText">${esc(t(profile.roles)[0])}</span><span class="caret" aria-hidden="true"></span></p>
            <p class="tagline" data-piece="print">${esc(t(profile.tagline))}</p>
            <div class="actions">
              <a class="btn btn-amber" href="#contact" data-piece="drop">${icon('mail')}${esc(t(ui.hero.contact))}</a>
              <a class="btn btn-line" href="${esc(t(profile.cv))}" download data-piece="drop">${icon('download')}${esc(t(ui.hero.cv))}</a>
            </div>
          </div>
        </div>
        <div class="hero-side">
          <div class="bu card term" data-kind="card" data-sec="hero" data-auto="0.7,2.6">
            <div class="term-bar" data-piece="drop"><i></i><i></i><i></i><span>~/sites/gelu-cv</span></div>
            <ol class="term-log">${log}</ol>
          </div>
        </div>
      </div>
      <div class="stats">${stats}</div>
      <div class="bu scroll-hint-wrap" data-kind="group" data-sec="hero" data-auto="2.6,0.8">
        <a class="scroll-hint" href="#about" data-piece="drop">${icon('arrow')}<span>${esc(t(ui.hero.scroll))}</span></a>
      </div>
    </section>`;

  /* ---------- about ---------- */
  const about = `
    <section class="section" id="about" data-sec="about">
      ${secHead('about')}
      <div class="about-grid">
        <div class="bu card about-text" data-kind="card" data-sec="about">
          ${t(profile.about).map((p) => `<p data-piece="print">${esc(p)}</p>`).join('')}
        </div>
        <div class="values">
          ${profile.values
            .map((v) => `
              <div class="bu card value" data-kind="card" data-sec="about">
                <span class="value-ic" data-piece="drop">${icon(v.icon)}</span>
                <div>
                  <h3 data-piece="print">${esc(t(v.title))}</h3>
                  <p data-piece="print">${esc(t(v.text))}</p>
                </div>
              </div>`)
            .join('')}
        </div>
      </div>
    </section>`;

  /* ---------- stack tower ---------- */
  const floorHtml = floors
    .map((f, i) => ({ f, i }))
    .reverse()
    .map(({ f, i }) => `
      <div class="floor" data-floor="${i}" data-sec="stack">
        <div class="floor-body">
          <span class="lvl">${t(ui.stack.level)}${i + 1}</span>
          <div class="floor-title">${icon(f.icon)}<div><b>${esc(t(f.title))}</b><small>${esc(t(f.blurb))}</small></div></div>
          <ul class="floor-chips">${f.items.map((c) => `<li class="chip">${esc(c)}</li>`).join('')}${
            f.items.length > 5 ? `<li class="chip chip-more">+${f.items.length - 5} ${esc(t(ui.stack.more))}</li>` : ''
          }</ul>
        </div>
      </div>`)
    .join('');

  const stack = `
    <section class="stack" id="stack" data-sec="stack">
      <div class="stack-pin">
        ${secHead('stack', `<div class="bu" data-kind="group" data-sec="stack"><p class="lead" data-piece="print">${esc(t(ui.stack.lead))}</p></div>`)}
        <div class="tower">
          <div class="tower-roof">
            <div class="roof-body">
              <span class="antenna" aria-hidden="true"><i></i></span>
              <span class="roof-sign">${esc(t(ui.stack.roof))}</span>
            </div>
          </div>
          ${floorHtml}
          <div class="tower-ground" aria-hidden="true"></div>
        </div>
      </div>
    </section>
    <section class="section section-tight" data-sec="stack">
      <div class="bu card toolbox" data-kind="card" data-sec="stack">
        <div class="toolbox-head">
          <span class="value-ic" data-piece="drop">${icon('wrench')}</span>
          <div><h3 data-piece="print">${esc(t(ui.stack.toolbox))}</h3><p data-piece="print">${esc(t(ui.stack.toolboxText))}</p></div>
        </div>
        <ul class="chips">${chips(toolbox)}</ul>
      </div>
    </section>`;

  /* ---------- experience ---------- */
  const jobHtml = jobs
    .map((j) => {
      const dates = `${month(j.start, lang)} – ${j.end ? month(j.end, lang) : t(ui.experience.present)}`;
      const tags = [
        !j.end && `<span class="tag tag-now">${esc(t(ui.experience.now))}</span>`,
        j.internship && `<span class="tag">${esc(t(ui.experience.internship))}</span>`,
      ].filter(Boolean).join('');
      const projects = j.projects
        ? `<div class="projects">${j.projects
            .map((p) => `
              <div class="bu card project${p.wide ? ' wide' : ''}" data-kind="card" data-sec="experience">
                <h4 data-piece="print">${icon(p.icon)}${esc(t(p.title))}</h4>
                <ul class="bullets">${t(p.highlights).map((h) => `<li data-piece="print">${esc(h)}</li>`).join('')}</ul>
                <ul class="chips chips-sm">${chips(p.tech)}</ul>
              </div>`)
            .join('')}</div>`
        : '';
      return `
        <article class="job${j.internship ? ' job-intern' : ''}">
          <span class="rivet" aria-hidden="true"></span>
          <div class="bu card job-card" data-kind="card" data-sec="experience">
            <div class="job-meta" data-piece="drop"><span class="dates">${esc(dates)}</span><span class="dur">${esc(duration(j.start, j.end, lang))}</span>${tags}</div>
            <h3 data-piece="print">${esc(t(j.role))}</h3>
            <p class="company" data-piece="print">${esc(j.company)} <span>· ${esc(t(j.location))}</span></p>
            <p class="summary" data-piece="print">${esc(t(j.summary))}</p>
            ${j.highlights ? `<ul class="bullets">${t(j.highlights).map((h) => `<li data-piece="print">${esc(h)}</li>`).join('')}</ul>` : ''}
            ${j.takeaway ? `<p class="takeaway" data-piece="print"><b>${esc(t(ui.experience.takeaway))}:</b> ${esc(t(j.takeaway))}</p>` : ''}
            <ul class="chips">${chips(j.tech)}</ul>
          </div>
          ${projects}
        </article>`;
    })
    .join('');

  const experience = `
    <section class="section" id="experience" data-sec="experience">
      ${secHead('experience')}
      <div class="timeline">
        <div class="girder" data-kind="girder" data-sec="experience" aria-hidden="true"><i></i></div>
        ${jobHtml}
      </div>
    </section>`;

  /* ---------- education ---------- */
  const education = `
    <section class="section" id="education" data-sec="education">
      ${secHead('education')}
      <div class="edu-grid">
        ${schools
          .map((s) => `
            <div class="bu card school" data-kind="card" data-sec="education">
              <div class="school-top" data-piece="drop"><span class="value-ic">${icon(s.icon)}</span><span class="tag">${esc(t(s.badge))}</span><span class="dates">${esc(s.period)}</span></div>
              <h3 data-piece="print">${esc(t(s.degree))}</h3>
              <p class="company" data-piece="print">${esc(t(s.school))}</p>
              <p class="muted" data-piece="print">${esc(t(s.faculty))}</p>
            </div>`)
          .join('')}
        <div class="bu card langs" data-kind="card" data-sec="education">
          <h3 data-piece="print">${icon('globe')}${esc(t(ui.education.languages))}</h3>
          ${spokenLanguages
            .map((l) => `
              <div class="lang-row" data-piece="print">
                <div class="lang-label"><b>${esc(t(l.name))}</b><span>${esc(t(l.level))}</span></div>
                <div class="bar"><i data-piece="grow" style="--w:${l.value}%"></i></div>
              </div>`)
            .join('')}
          <p class="muted license" data-piece="print">${icon('car')}${esc(t(ui.education.license))}</p>
        </div>
        <div class="bu card volunteer" data-kind="card" data-sec="education">
          <div class="school-top" data-piece="drop"><span class="value-ic">${icon('heart')}</span><span class="tag">${esc(t(ui.education.volunteering))}</span><span class="dates">${esc(volunteering.period)}</span></div>
          <h3 data-piece="print">${esc(volunteering.org)}</h3>
          <p class="muted" data-piece="print">${esc(t(volunteering.text))}</p>
        </div>
      </div>
    </section>`;

  /* ---------- contact ---------- */
  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(t(ui.contact.subject))}`;
  const contact = `
    <section class="section" id="contact" data-sec="contact">
      ${secHead('contact')}
      <div class="bu card contact-card" data-kind="card" data-sec="contact" data-final="1">
        <p class="lead" data-piece="print">${esc(t(ui.contact.lead))}</p>
        <div class="email-row" data-piece="drop">
          <a class="email" href="${mailto}">${icon('mail')}<span>${esc(profile.email)}</span></a>
          <button class="btn btn-ghost" id="copyBtn" type="button" data-copied="${esc(t(ui.contact.copied))}">${icon('copy')}<span>${esc(t(ui.contact.copy))}</span></button>
        </div>
        <div class="contact-grid">
          <div class="contact-item" data-piece="drop">${icon('pin')}<div><small>${esc(t(ui.contact.location))}</small><b>${esc(t(profile.location))}</b></div></div>
          <div class="contact-item" data-piece="drop">${icon('download')}<div><small>${esc(t(ui.contact.cv))}</small><b><a href="${esc(t(profile.cv))}" download>${esc(lang.toUpperCase())}</a> · <a href="${esc(profile.cv[otherLang])}" download>${esc(otherLang.toUpperCase())}</a></b></div></div>
          ${profile.showPhone && profile.phone ? `<div class="contact-item" data-piece="drop">${icon('phone')}<div><small>Phone</small><b><a href="tel:${profile.phone.replace(/\s/g, '')}">${esc(profile.phone)}</a></b></div></div>` : ''}
          ${socials.map(([k, url]) => `<div class="contact-item" data-piece="drop">${icon(k)}<div><small>${esc(k)}</small><b><a href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace(/^https?:\/\/(www\.)?/, ''))}</a></b></div></div>`).join('')}
        </div>
        <a class="btn btn-amber btn-big" href="${mailto}" data-piece="drop">${icon('rocket')}${esc(t(ui.contact.write))}</a>
      </div>
    </section>`;

  /* ---------- footer ---------- */
  const footer = `
    <p>${esc(t(ui.footer.crew))} ${esc(profile.fullName)} · © ${new Date().getFullYear()}</p>
    <div class="footer-actions">
      <button class="btn btn-ghost" id="rebuildBtn" type="button">↺ ${esc(t(ui.footer.rebuild))}</button>
      <button class="btn btn-ghost" id="motionBtn" type="button" data-on="${esc(t(ui.footer.motionOn))}" data-off="${esc(t(ui.footer.motionOff))}"></button>
      <a class="btn btn-ghost" href="#top">↑ ${esc(t(ui.footer.top))}</a>
    </div>`;

  return { nav, main: hero + about + stack + experience + education + contact, footer };
}
