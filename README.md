# Mood → Motion

Standalone live demo: feeling tags and clusters drive element, effect, interaction, and background motion previews.

## Local

```bash
npm run build
python3 serve-local.py
```

Open http://127.0.0.1:8765/

## Regenerate map JSON

Edit `motion-vibes.mjs`, `animation-ref-presets.mjs`, or `reactbits-name-blurbs.mjs`, then:

```bash
npm run build
```

Outputs a copy under `mood-to-motion-map-out/` and syncs `public/mood-to-motion-map.json`.

## Deploy (Vercel)

Connect this GitHub repo to a new Vercel project. Production URL: assign **`moodtomotion.vercel.app`** in Project → Settings → Domains.

Build uses `npm run build` and publishes `public/`.
