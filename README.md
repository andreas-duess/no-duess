# How a no sounds across Europe

Interactive map of Europe: select a country to read how it says no. Text is the article
"How a no sounds across Europe", verbatim, in `src/data/entries.js`.

Same stack and design tokens as trade.duess.com (Vite, static, Inter and JetBrains Mono).

## Map

`src/data/map.json` holds pre-projected SVG paths, so the page needs no map library at runtime.
Rebuild it with:

```bash
npm run build-map
```

Source is Natural Earth (public domain), Lambert azimuthal equal-area projection centred on Europe.
Borders are the internationally recognised ones (Crimea is drawn as part of Ukraine). England,
Scotland, Wales and Northern Ireland are separate shapes; the "UK" entry is England and Northern Ireland.

## Development and deploy

```bash
npm install
npm run dev
```

Deploy to Cloudflare (Worker `no-duess` with static assets, custom domain no.duess.com, set in `wrangler.jsonc`). Uses the wrangler login on the Mac Mini:

```bash
npm run deploy
```

## License

MIT. Built by Andreas Duess / Duess Strategies Inc.
