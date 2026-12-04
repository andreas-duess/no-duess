// Renders public/og.jpg (2400x1260), the link preview image for no.duess.com.
// Needs puppeteer, which is not a dependency of this repo:
//   PUPPETEER=/path/to/node_modules/puppeteer node scripts/build-og.mjs

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const { default: puppeteer } = await import(
  pathToFileURL(resolve(process.env.PUPPETEER || 'node_modules/puppeteer', 'lib/esm/puppeteer/puppeteer.js')).href
);

const map = JSON.parse(await readFile(resolve(root, 'src/data/map.json'), 'utf8'));
const logo = await readFile(resolve(root, 'public/ds-logo-light.svg'), 'base64');
const font = (pkg, file) => pathToFileURL(resolve(root, 'node_modules/@fontsource', pkg, 'files', file)).href;

const HIGHLIGHT = 'france';
const land = map.shapes
  .map((s) => `<path class="${s.entry ? (s.entry === HIGHLIGHT ? 'hi' : 'entry') : 'land'}" d="${s.d}"/>`)
  .join('');

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Inter; font-weight: 400; src: url(${font('inter', 'inter-latin-400-normal.woff2')}); }
@font-face { font-family: Inter; font-weight: 600; src: url(${font('inter', 'inter-latin-600-normal.woff2')}); }
@font-face { font-family: 'JetBrains Mono'; font-weight: 500; src: url(${font('jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff2')}); }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; position: relative; overflow: hidden; background: #0b1226; font-family: Inter, sans-serif; -webkit-font-smoothing: antialiased; }
.map { position: absolute; top: -30px; left: 590px; width: 800px; height: ${Math.round((800 * map.h) / map.w)}px; }
.land { fill: #131b36; stroke: #0b1226; stroke-width: 1; }
.entry { fill: #2b3a68; stroke: #0b1226; stroke-width: 1; }
.hi { fill: #e0982c; stroke: #0b1226; stroke-width: 1; }
.fade { position: absolute; inset: 0; background: linear-gradient(90deg, #0b1226 40%, rgba(11, 18, 38, 0.6) 48%, rgba(11, 18, 38, 0) 58%); }
.glow { position: absolute; inset: -20% -10% auto; height: 75%; background: radial-gradient(55% 50% at 25% 15%, rgba(224, 152, 44, 0.14), transparent 60%); }
.content { position: absolute; inset: 0; padding: 56px 64px; display: flex; flex-direction: column; }
.logo { height: 60px; width: auto; align-self: flex-start; margin-left: -14px; }
.eyebrow { margin-top: 62px; display: flex; align-items: center; gap: 14px; font-family: 'JetBrains Mono', monospace; font-weight: 500; font-size: 15px; letter-spacing: 0.1em; text-transform: uppercase; color: #e0982c; }
.eyebrow i { display: block; width: 44px; height: 2px; background: #e0982c; }
h1 { margin-top: 22px; font-size: 74px; font-weight: 600; line-height: 1.04; letter-spacing: -0.03em; color: #fff; }
h1 em { font-style: normal; display: inline-block; padding-bottom: 0.12em; background: linear-gradient(90deg, #ffbd59, #e0982c 60%, #ff8a3d); -webkit-background-clip: text; background-clip: text; color: transparent; }
.lead { margin-top: 18px; max-width: 470px; font-size: 22px; line-height: 1.45; color: #b7bdcf; }
.base { margin-top: auto; display: flex; justify-content: space-between; align-items: baseline; }
.url { font-family: 'JetBrains Mono', monospace; font-weight: 500; font-size: 17px; color: #e0982c; }
.by { font-size: 16px; color: #b7bdcf; }
</style></head><body>
<svg class="map" viewBox="0 0 ${map.w} ${map.h}">${land}</svg>
<div class="fade"></div><div class="glow"></div>
<div class="content">
  <img class="logo" src="data:image/svg+xml;base64,${logo}" />
  <p class="eyebrow"><i></i>Interactive map</p>
  <h1>How a no sounds<br /><em>across Europe.</em></h1>
  <p class="lead">Check if what you thought was a yes is actually a no.</p>
  <div class="base"><span class="url">no.duess.com</span><span class="by">Andreas Duess</span></div>
</div>
</body></html>`;

const browser = await puppeteer.launch({ headless: 'new', args: ['--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });
const tmp = resolve(root, '.wrangler/tmp/og.html');
await (await import('node:fs/promises')).mkdir(resolve(root, '.wrangler/tmp'), { recursive: true });
await (await import('node:fs/promises')).writeFile(tmp, html);
await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: resolve(root, 'public/og.jpg'), type: 'jpeg', quality: 88 });
await browser.close();
console.log('public/og.jpg written');
