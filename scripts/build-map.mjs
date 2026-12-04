// Builds src/data/map.json: pre-projected SVG paths for the Europe map.
//
// Sources (Natural Earth, public domain):
//   - 10m countries, Ukraine point of view: internationally recognised borders
//     (the default Natural Earth files draw Crimea as part of Russia)
//   - 50m map units: England, Scotland, Wales and Northern Ireland as separate shapes
//   - 110m countries: Canada, for the inset
//
// Usage: node scripts/build-map.mjs [dir with already downloaded .geojson files]

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { geoAzimuthalEqualArea, geoConicConformal, geoGraticule, geoPath } from 'd3-geo';

const BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const FILES = {
  countries: 'ne_10m_admin_0_countries_ukr.geojson',
  units: 'ne_50m_admin_0_map_units.geojson',
  small: 'ne_110m_admin_0_countries.geojson',
};

const localDir = process.argv[2];

async function load(name) {
  if (localDir && existsSync(join(localDir, name))) {
    return JSON.parse(await readFile(join(localDir, name), 'utf8'));
  }
  const res = await fetch(BASE + name);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return res.json();
}

// Map shape -> article entry. Latvia and Lithuania share one entry; the UK entry
// covers England and Northern Ireland, because Scotland and Wales have their own.
const ENTRY_BY_A3 = {
  SWE: 'sweden', FIN: 'finland', DNK: 'denmark', NOR: 'norway', EST: 'estonia',
  LVA: 'latvia-lithuania', LTU: 'latvia-lithuania',
  IRL: 'ireland', NLD: 'netherlands', BEL: 'belgium', FRA: 'france', DEU: 'germany',
  AUT: 'austria', CHE: 'switzerland',
  PRT: 'portugal', ESP: 'spain', ITA: 'italy', GRC: 'greece',
  POL: 'poland', CZE: 'czech-republic', HUN: 'hungary', ROU: 'romania',
  RUS: 'russia', UKR: 'ukraine', TUR: 'turkey',
};
const ENTRY_BY_UNIT = { ENG: 'uk', NIR: 'uk', SCT: 'scotland', WLS: 'wales' };

const W = 1000;
const MIN_RING_AREA = 1.2; // px², drops islands too small to see
const MIN_STEP = 0.6; // px, thins coastline detail below what the screen shows

// Collects projected rings instead of drawing them, so they can be thinned.
function ringCollector() {
  const rings = [];
  let cur = null;
  return {
    rings,
    moveTo(x, y) { cur = [[x, y]]; rings.push(cur); },
    lineTo(x, y) { cur.push([x, y]); },
    closePath() {},
    arc() {},
  };
}

function ringArea(r) {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
  return Math.abs(a / 2);
}

function thin(r) {
  const out = [r[0]];
  for (let i = 1; i < r.length - 1; i++) {
    const p = out[out.length - 1];
    if (Math.hypot(r[i][0] - p[0], r[i][1] - p[1]) >= MIN_STEP) out.push(r[i]);
  }
  if (r.length > 1) out.push(r[r.length - 1]);
  return out;
}

const fmt = (n) => String(Math.round(n * 10) / 10);

function toPath(projection, feature, minArea = MIN_RING_AREA) {
  const ctx = ringCollector();
  geoPath(projection, ctx)(feature);
  const rings = ctx.rings.filter((r) => r.length > 3 && ringArea(r) >= minArea).map(thin);
  if (!rings.length) return null;
  const d = rings.map((r) => 'M' + r.map((p) => fmt(p[0]) + ',' + fmt(p[1])).join('L') + 'Z').join('');
  const biggest = rings.reduce((a, b) => (ringArea(a) > ringArea(b) ? a : b));
  const xs = biggest.map((p) => p[0]);
  const ys = biggest.map((p) => p[1]);
  return { d, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map((n) => Math.round(n)) };
}

const [countries, units, small] = await Promise.all([load(FILES.countries), load(FILES.units), load(FILES.small)]);

// Lambert azimuthal equal-area centred on Europe (the projection of ETRS89-LAEA).
const frame = {
  type: 'MultiPoint',
  coordinates: [[-23, 64.5], [-9.6, 36.2], [26, 34.6], [44.5, 39.5], [29, 71.2], [41, 56]],
};
const projection = geoAzimuthalEqualArea().rotate([-10, -52]).fitWidth(W - 40, frame);
const [[x0, y0], [x1, y1]] = geoPath(projection).bounds(frame);
const [tx, ty] = projection.translate();
projection.translate([tx - x0 + 20, ty - y0 + 20]);
const H = Math.round(y1 - y0 + 40);
projection.clipExtent([[0, 0], [W, H]]);

const shapes = [];
for (const f of countries.features) {
  const a3 = f.properties.ADM0_A3;
  if (a3 === 'GBR') continue;
  const p = toPath(projection, f);
  if (p) shapes.push({ id: a3, name: f.properties.NAME_LONG || f.properties.ADMIN, entry: ENTRY_BY_A3[a3] || null, ...p });
}
for (const f of units.features) {
  if (f.properties.ADM0_A3 !== 'GBR') continue;
  const p = toPath(projection, f);
  if (p) shapes.push({ id: f.properties.GU_A3, name: f.properties.GEOUNIT, entry: ENTRY_BY_UNIT[f.properties.GU_A3], ...p });
}

const missing = [...Object.values(ENTRY_BY_A3), ...Object.values(ENTRY_BY_UNIT)].filter(
  (e) => !shapes.some((s) => s.entry === e),
);
if (missing.length) throw new Error('No shape for: ' + missing.join(', '));

// Entries first in the file means they are drawn last by the page (on top).
shapes.sort((a, b) => (a.entry ? 1 : 0) - (b.entry ? 1 : 0));

const graticule = toPath(projection, geoGraticule().step([10, 10])(), 0);

// Canada inset: its own conic projection, drawn in a corner of the map.
const canada = small.features.find((f) => f.properties.ADM0_A3 === 'CAN');
const IW = 170;
const IH = 132;
const insetProjection = geoConicConformal().parallels([49, 77]).rotate([96, 0]).fitExtent([[6, 6], [IW - 6, IH - 6]], canada);
const inset = { w: IW, h: IH, entry: 'canada', name: 'Canada', d: toPath(insetProjection, canada, 0.5).d };

const out = { w: W, h: H, shapes, graticule: graticule ? graticule.d : '', inset };
const target = resolve(import.meta.dirname, '../src/data/map.json');
await writeFile(target, JSON.stringify(out));
console.log(`map.json: ${W}x${H}, ${shapes.length} shapes, ${shapes.filter((s) => s.entry).length} clickable, ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`);
