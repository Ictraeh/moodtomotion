# Motion animations catalog

Generated lists of motion/animation entries for tooling and prompts.

## Outputs

- `motion-animations-catalog.json` — full rows + `meta` (counts, validation)
- `motion-animations-catalog.csv` — same columns, spreadsheet-friendly

## Columns

| Field | Description |
| --- | --- |
| `animation_types` | One or more of: text / element / special effects (component) / background |
| `prompt` | MotionSites: full `prompt_text`; libraries: short spec |
| `code_usage`, `code_javascript`, `code_css` | How to implement; full source lives on doc URLs |
| `interactive` | `yes` / `no` (heuristic) |
| `preview_link` | Doc or site canvas where available |
| `look_description`, `style_description` | Short visual/style notes |

## Regenerate

From this bundle folder (the repo root when using the merged layout):

```bash
npm run catalog:motion
```

If you use a full build that writes `public/mood-to-motion-map.json`, run that first so React Bits rows populate.

MotionSites JSON is resolved via `scripts/pandora-paths.mjs`: **this folder**, a **parent folder whose name contains “pandora”** (e.g. `…/Designer's pandora box/`), optional **`motionsites/`** or **`Mood to Motion/`** paths, then legacy siblings. Override with `MOTIONSITES_JSON` or `DESIGNERS_PANDORA_BOX`.

### Registry enrichment (React Bits, Magic UI, Kokonut)

By default, `catalog:motion` **fetches official shadcn registry JSON** for those sources and fills **`prompt`** (title + description + deps + links), **`code_usage`** (CLI install), **`code_javascript`** (bundled `.tsx/.jsx`), and **`code_css`** (`.css` files when present). This matches what the doc sites ship in their “Code” tabs.

| Env | Effect |
| --- | --- |
| `ENRICH_REGISTRY=0` | Skip all registry HTTP fetches (offline / fast pass) |
| `ENRICH_CONCURRENCY` | Parallel fetches (default `8`) |
| `CATALOG_CSV_MAX_CELL` | Max characters per big CSV cell (default `32000` for Excel) |
| `CATALOG_MAX_JS_CHARS` / `CATALOG_MAX_CSS_CHARS` | Cap size in JSON output |

## Scope

This catalog merges **29 MotionSites free prompts** (validated against `motionsites-free-prompts-index.json`), **130 React Bits** names from `reactbits-name-blurbs.mjs`, and **curated** GSAP, Anime.js, Magic UI, Kokonut UI, and Animate UI doc rows. It does **not** mirror full upstream repositories; use `preview_link` for canonical code.
