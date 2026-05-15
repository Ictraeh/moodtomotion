# Designer’s Pandora Box — Mood → Motion bundle

This folder is the **project root**: demo HTML, catalog outputs, and `scripts/` live here together with optional shared exports (MotionSites JSON, mood map, etc.).

## Quick start

```bash
npm run catalog:motion
```

- **Catalog output**: [`motion-animations-catalog/`](motion-animations-catalog/README.md)
- **Demo**: `mood-motion-demo.html`
- **Path resolution**: [`scripts/pandora-paths.mjs`](scripts/pandora-paths.mjs) — `DESIGNERS_PANDORA_BOX`, `MOTIONSITES_JSON`, `CATALOG_OUT_DIR`

If you still have an outer `moodtomotion/` wrapper (Downloads layout), open **this** folder in the editor and run commands from here.

---

## Shared data layout

Place cross-project exports in this same folder (or use env vars) so scripts do not depend on a fixed `Downloads/…` path.

### Suggested layout

```
designers-pandora-box/
  README.md                    ← this file
  motionsites/                 ← optional grouping
    motionsites-free-prompts-full.json
    motionsites-free-prompts.json
    motionsites-free-prompts-index.json
  mood-to-motion-map-out/      ← optional: set MOOD_MAP_DIR when running the map generator
    mood-to-motion-map.json
  …
```

You can also keep the three MotionSites files **directly** here (no `motionsites/` subfolder).

### Environment overrides

| Variable | Purpose |
| --- | --- |
| `DESIGNERS_PANDORA_BOX` | Absolute path to the folder that contains (or should contain) these exports |
| `MOTIONSITES_JSON` | Exact path to `motionsites-free-prompts-full.json` (or array export) |
| `MOOD_MAP_DIR` | Output directory for `generate-mood-to-motion-map.mjs` (if you use that script) |

### Auto-detection

When the repo folder name matches `*pandora*`, that folder is treated as the bundle root. Otherwise tools look for a nested `designers-pandora-box/` directory, walk parents for a `*pandora*` folder, then fall back to legacy sibling paths under the repo parent.
