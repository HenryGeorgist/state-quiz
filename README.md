# US State Quiz — groundwork-geo + Vite + redux-bundler

A geography quiz map app built on [`@usace/groundwork-geo`](https://github.com/USACE/groundwork-geo):

- **Prompt**: "Click the shape of *Kentucky*" (random from 50 states + DC)
- **Three chances** per state; wrong picks are called out, and if you run out,
  the answer is highlighted on the map
- **FCC lookup**: every map click is sent to the [FCC Area API](https://geo.fcc.gov/api/census)
  through a Vite dev-server proxy (`/fcc` → `https://geo.fcc.gov`), and the returned
  state + county (with FIPS codes) are shown in the corner panel
- **Base map**: US states drawn as **black outlines on a white background**
  (the library's default OSM tile layer is removed; map background set to white)
- **Stack**: React 18, Vite 5, redux-bundler (app store) + the library's internal
  map store, OpenLayers under the hood

## Run in a VS Code devcontainer (recommended)

1. Install the **Dev Containers** extension.
2. `code .` in the project folder.
3. Command Palette → **Dev Containers: Reopen in Container**.
4. Wait for `npm install` (runs automatically via `postCreateCommand`).
5. `npm run dev` → http://localhost:5173 (port 5173 is auto-forwarded).

## Run locally

Node 18+ (22 recommended):

```bash
npm install
npm run dev
```

## How it fits together

- `src/store.js` — the app's own redux-bundler store (`quiz` + `fcc` bundles).
  `@usace/groundwork-geo` ships an internal store for maps/layers/basemaps,
  provided by `MapLayout`; the map click handler bridges the two via the
  app-store module import (see `src/layers/us-states.js`).
- The library's `GeoJSONLayer` assumes EPSG:3857 source data, so
  `loadUsStatesGeoJSON()` reprojects the 4326 states file before handoff.
- Quiz correctness comes from the clicked shape (instant, reliable); the FCC
  call is informational — if the API is down, the quiz still works.

## FCC proxy

The dev server proxies `/fcc/*` → `https://geo.fcc.gov/*` (prefix stripped,
`changeOrigin: true`), mirroring the requested webpack-dev-server config.
The proxy is dev-only; for a production build, either put a real proxy in
front of the app or point `FCC_BASE` in `src/bundles/fcc-bundle.js` at the
API directly (CORS permitting).