import './styles.css';
import MAP from './data/map.json';
import { ENTRIES, REGIONS } from './data/entries.js';

const app = document.getElementById('app');
const byId = new Map(ENTRIES.map((e) => [e.id, e]));
const regionName = new Map(REGIONS.map((r) => [r.id, r.name]));

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const ARROW_LEFT = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>`;
const ARROW_RIGHT = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

const fromHash = () => {
  const id = location.hash.slice(1);
  return byId.has(id) ? id : null;
};

const state = { active: fromHash() || 'germany' };

function linesHtml(lines) {
  return lines
    .map(([kind, text]) => {
      if (kind === 'or') return `<span class="no-or">Or</span>`;
      return `<span class="${kind === 'q' ? 'no-say' : 'no-note'}">${esc(text)}</span>`;
    })
    .join(' ');
}

function shapeHtml(s) {
  if (!s.entry) return `<path class="land" d="${s.d}"/>`;
  const entry = byId.get(s.entry);
  return `<path class="land is-entry" d="${s.d}" data-entry="${s.entry}" tabindex="0" role="button" aria-label="${esc(entry.name)}"/>`;
}

function mapHtml() {
  const { inset } = MAP;
  const ix = 16;
  const iy = 195; // open Atlantic between Iceland and Ireland
  return `
    <svg class="map" viewBox="0 0 ${MAP.w} ${MAP.h}" role="group" aria-label="Map of Europe. Select a country to read how it says no.">
      <path class="graticule" d="${MAP.graticule}"/>
      ${MAP.shapes.map(shapeHtml).join('')}
      <g class="inset" transform="translate(${ix} ${iy})">
        <rect class="inset-frame" width="${inset.w}" height="${inset.h}" rx="8"/>
        <path class="land is-entry" d="${inset.d}" data-entry="${inset.entry}" tabindex="0" role="button" aria-label="${esc(inset.name)}"/>
        <text class="inset-label" x="10" y="${inset.h - 10}">${esc(inset.name)}</text>
      </g>
    </svg>`;
}

function listHtml() {
  return REGIONS.map(
    (r) => `
      <section class="region">
        <h3 class="region-name">${esc(r.name)}</h3>
        <ul class="region-list">
          ${ENTRIES.filter((e) => e.region === r.id)
            .map(
              (e) => `
            <li>
              <button type="button" class="row" data-entry="${e.id}">
                <span class="row-name">${esc(e.name)}</span>
                <span class="row-text">${linesHtml(e.lines)}</span>
              </button>
            </li>`,
            )
            .join('')}
        </ul>
      </section>`,
  ).join('');
}

function render() {
  app.innerHTML = `
    <header class="site-header">
      <div class="inner header-bar">
        <div class="header-left">
          <a class="site-name" href="https://duess.com/" title="Duess Strategies">
            <img src="/ds-logo-light.svg" alt="Duess Strategies" class="site-logo" />
          </a>
        </div>
        <nav class="header-nav" aria-label="Duess Strategies">
          <a class="header-link" href="https://duess.com/">duess.com</a>
        </nav>
      </div>
    </header>

    <section class="hero">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="inner">
        <p class="eyebrow"><span class="dash" aria-hidden="true"></span>Interactive map</p>
        <h1>How a no sounds <em>across Europe.</em></h1>
        <p class="hero-lead">We’ve all left a meeting with international partners certain we heard a yes. Often it wasn’t one. This map shows what a yes, a no and everything in between sounds like across Europe.</p>
        <p class="hero-lead">Select a country to check if what you thought was a yes is actually a no.</p>
        <p class="hero-share">Got a version to share? Email <a href="mailto:andreas@duess.com">andreas@duess.com</a></p>
      </div>
    </section>

    <main class="workspace-band">
      <div class="inner stage">
        <div class="card map-card">
          <div class="map-wrap">
            ${mapHtml()}
            <div class="map-tip" hidden></div>
          </div>
        </div>
        <aside class="card callout" aria-live="polite"></aside>
      </div>
    </main>

    <section class="list-band">
      <div class="inner">
        <p class="eyebrow"><span class="dash" aria-hidden="true"></span>The full list</p>
        <h2 class="list-title">All ${ENTRIES.length}, by region</h2>
        <div class="regions">${listHtml()}</div>
      </div>
    </section>

    <footer class="site-footer">
      <div class="inner footer-inner">
        <div class="footer-base">
          <div class="footer-meta">
            <span>&copy; 2026 Duess Strategies Inc.</span>
            <ul class="footer-legal">
              <li><a href="/privacy-policy/">Privacy Policy</a></li>
              <li><a href="/terms/">Terms of Use</a></li>
            </ul>
            <span>Map data: Natural Earth.</span>
          </div>
          <span class="footer-help">Got a version to share? Email <a href="mailto:andreas@duess.com">andreas@duess.com</a>.</span>
        </div>
      </div>
    </footer>
  `;

  bindEvents();
  select(state.active, { updateHash: false });
}

function renderCallout() {
  const entry = byId.get(state.active);
  const i = ENTRIES.indexOf(entry);
  app.querySelector('.callout').innerHTML = `
    <p class="eyebrow"><span class="dash" aria-hidden="true"></span>${esc(regionName.get(entry.region))}</p>
    <h2 class="callout-name">${esc(entry.name)}</h2>
    <div class="callout-lines">${linesHtml(entry.lines)}</div>
    <div class="callout-nav">
      <button type="button" class="btn btn-ghost btn-sm" data-step="-1" aria-label="Previous country">${ARROW_LEFT}</button>
      <span class="callout-count">${i + 1} / ${ENTRIES.length}</span>
      <button type="button" class="btn btn-ghost btn-sm" data-step="1" aria-label="Next country">${ARROW_RIGHT}</button>
    </div>
  `;
}

function select(id, { updateHash = true } = {}) {
  if (!byId.has(id)) return;
  state.active = id;
  app.querySelectorAll('[data-entry]').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.entry === id);
  });
  renderCallout();
  if (updateHash) history.replaceState(null, '', '#' + id);
}

function bindEvents() {
  const svg = app.querySelector('.map');
  const tip = app.querySelector('.map-tip');
  const wrap = app.querySelector('.map-wrap');

  svg.addEventListener('click', (e) => {
    const el = e.target.closest('[data-entry]');
    if (el) select(el.dataset.entry);
  });

  svg.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest('[data-entry]');
    if (!el) return;
    e.preventDefault();
    select(el.dataset.entry);
  });

  // Country name next to the pointer (mouse only; touch goes straight to the callout).
  svg.addEventListener('pointermove', (e) => {
    const el = e.pointerType === 'mouse' ? e.target.closest('[data-entry]') : null;
    if (!el) {
      tip.hidden = true;
      return;
    }
    const box = wrap.getBoundingClientRect();
    tip.textContent = byId.get(el.dataset.entry).name;
    tip.style.left = e.clientX - box.left + 'px';
    tip.style.top = e.clientY - box.top + 'px';
    tip.hidden = false;
  });
  svg.addEventListener('pointerleave', () => {
    tip.hidden = true;
  });

  app.querySelector('.callout').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-step]');
    if (!btn) return;
    const i = ENTRIES.findIndex((x) => x.id === state.active);
    const next = ENTRIES[(i + Number(btn.dataset.step) + ENTRIES.length) % ENTRIES.length];
    select(next.id);
    app.querySelector(`.callout [data-step="${btn.dataset.step}"]`).focus();
  });

  app.querySelector('.regions').addEventListener('click', (e) => {
    const row = e.target.closest('.row');
    if (!row) return;
    select(row.dataset.entry);
    app.querySelector('.stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  window.addEventListener('hashchange', () => {
    const id = fromHash();
    if (id && id !== state.active) select(id, { updateHash: false });
  });
}

render();
