# New Year 2027 (`new-year-2027`) — Agent Guide

Self-contained seasonal fireworks and winter decor plugin for Homecraft (`mode: "standard"`, `PLUGIN_API = 1`). Runs fully client-side with zero external assets, zero network requests, and no backend service. Read this file before installing, configuring, customizing, or removing `new-year-2027` in a Homecraft site.

## 1. Preflight

- Target site must include `engine/plugins.js` and `engine/manifest.json` version `>= 0.3.0`.
- If the site is an older fork without `engine/plugins.js`, upgrade `engine/` first following `engine/UPDATING.md` (`npm run update`). Do not overwrite `world/`, `index.html`, `home.config.js`, or `tools/build.sh`.
- Review `world/layout.js` in the target site (`ISLAND`, `HOUSE`, `POOL`, `SPAWN`, `MAILBOX`, `PORTAL`, `INTRO`) to pick clean coordinates for the sign, pine, eaves, and optional tabletop champagne flutes.

## 2. Install

Run from the target Homecraft site root:

```sh
npx --yes github:terryHu7/homecraft-plugins add new-year-2027 --json
```

Files install into `world/plugins/new-year-2027/`.

## 3. Configure `home.config.js`

Minimal zero-config setup:

```js
plugins: ['new-year-2027'],
```

Customized site example (recommended when adapting coordinates to an existing house and patio):

```js
plugins: [
  {
    id: 'new-year-2027',
    year: '2027',
    target: '2027-01-01T00:00:00+08:00',
    startInShow: false,
    autoNightShow: true,
    view: { pos: [10, 16, 74], portrait: [4, 21, 108], look: [0.5, 14, 0] },
    fireworks: { z: -20, width: 118, minY: 24, maxY: 43, portraitMaxY: 64 },
    sign: { x: -7.25, z: 21.35, yaw: 0, text: '2027', scale: 1 },
    pine: { x: 15, z: 23.8, scale: 1 },
    eaves: { x0: -21, x1: 25, y: 10.52, z: 17.07, bays: 8, sag: 0.44 },
    toasts: [
      { x: -13.83, y: 0.86, z: 19.09, fill: 0.092 },
      { x: -12.22, y: 0.86, z: 18.95, fill: 0.078 },
    ],
  },
],
```

### Placement Notes

- **`sign`**: Supports any digits `0–9` (up to 6 digits). Auto-avoids `SPAWN`, `MAILBOX`, `PORTAL`, `POOL`, and `HOUSE` when omitted; pass `{ x, z, y?, yaw?, text?, scale? }` to align with a terrace or lawn, or `false` to hide.
- **`pine`**: Frosted multi-tier pine with warm fairy lamps. Auto-placed on open south grass when omitted; pass `{ x, z, y?, scale? }` to fit the site's landscaping, or `false` to hide.
- **`eaves`**: Catenary string lights. Automatically derived from `HOUSE` (`x0 - 1` to `x1 + 1`, `y = height + 0.52`, `z = z1 + 1.07`) when omitted and skipped when `HOUSE` is absent. Pass explicit bounds if the site's roof fascia uses custom overhang coordinates, or `false` to hide.
- **`toasts`**: Disabled by default because tabletop height (`y`) and seat positions vary per site. Inspect the site's table furniture coordinates before enabling.
- **`target`**: If omitted, defaults to Jan 1 `00:00:00` of `year` in the visitor's local timezone. Set an explicit ISO 8601 string with timezone offset for a synchronized event countdown.
- **`startInShow`**: Set `true` for a dedicated event link so visitors open directly into the snow-night fireworks view (automatically overrides `INTRO` during startup and restores it on dispose).
- Keep all placed decorations clear of `POOL`, `MAILBOX`, `SPAWN`, doorways, and the 3 m arrival lane in front of `PORTAL`.
- Do not modify `engine/` or `world/build.js` for standard installation.

## 4. Common Follow-up Customizations

- **Use for another year (e.g., 2028)**: set `year: '2028'` (and optionally `target: '2028-01-01T00:00:00+08:00'`). The corner badge, countdown greeting, and voxel marquee sign update together.
- **Fireworks-only mode (no ground props)**: pass `sign: false, pine: false, eaves: false, toasts: []`.
- **Disable background night bursts**: set `autoNightShow: false`; fireworks still play when the user opens the viewing toggle.
- **Debug / scripting handle**: `__home.plugins.get('new-year-2027')` exposes `{ watch, leave, toggle, launch, replay, finale, isWatching }`.
- **Seasonal turn-off**: set `enabled: false` on the plugin entry in `home.config.js` to deactivate cleanly without deleting files.

## 5. Verification

1. Start local preview (`python3 tools/serve.py`) and run `npm run check`.
2. Verify desktop (`1280×800`) and mobile (`390×844`) in each enabled language (`/?lang=en`, `/?lang=zh`):
   - `__home.plugins.status()` reports `{ id: 'new-year-2027', state: 'active' }`.
   - The `2027` fireworks button in `#corner` aligns cleanly with adjacent buttons on desktop and mobile.
   - Clicking the button enters snow-night fireworks mode, displays the bilingual countdown at the bottom, and hides non-essential HUD panels.
   - Tapping the sky launches an extra firework shell; clicking `#soundButton` toggles synthesized firework reports without errors.
   - Pressing `Escape` or clicking `×` exits cleanly and restores the previous weather and time settings.
   - Zero console/page errors; draw calls `<= 60` and triangles `<= 200,000`.
3. Remind the user to commit and redeploy through their hosting setup.

## 6. Remove

```sh
npx --yes github:terryHu7/homecraft-plugins remove new-year-2027 --json
```

Then remove `'new-year-2027'` (or `{ id: 'new-year-2027', ... }`) from `plugins` in `home.config.js`.
