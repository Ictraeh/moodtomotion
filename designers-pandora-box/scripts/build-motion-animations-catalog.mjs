/**
 * Builds a unified motion/animation catalog (JSON + CSV):
 * - All MotionSites free prompts (from motionsites-free-prompts-full.json or .json array)
 * - React Bits index from public/mood-to-motion-map.json (130 components)
 * - Curated GSAP, Anime.js, Magic UI, Kokonut UI, Animate UI rows
 *
 * Usage:
 *   node scripts/build-motion-animations-catalog.mjs
 *   MOTIONSITES_JSON="/path/to/motionsites-free-prompts-full.json" node scripts/build-motion-animations-catalog.mjs
 *   DESIGNERS_PANDORA_BOX="/path/to/Designers Pandora Box" node scripts/build-motion-animations-catalog.mjs
 *   CATALOG_OUT_DIR="/path/to/motion-animations-catalog" node scripts/build-motion-animations-catalog.mjs
 *
 * Full upstream source code is not mirrored here — use preview_link and official docs.
 */
import fs from "fs";
import path from "path";
import {
  gsapRows,
  animeJsRows,
  magicUiRows,
  kokonutRows,
  animateUiRows,
} from "./motion-catalog-curated-libraries.mjs";
import {
  getDesignersPandoraBoxRoot,
  repoRoot,
  resolveMotionsitesJsonPath,
  motionsitesJsonCandidates,
  motionsitesJsonEnvStale,
  motionsitesIndexCandidates,
} from "./pandora-paths.mjs";
import { enrichRegistryBackedRows } from "./registry-enrichment.mjs";
import { expandMotionSitesToRows } from "./motionsites-animation-split.mjs";

const root = repoRoot;
const outDir = process.env.CATALOG_OUT_DIR
  ? path.resolve(process.env.CATALOG_OUT_DIR)
  : path.join(root, "motion-animations-catalog");

if (process.env.CATALOG_OUT_DIR) {
  const defaultDir = path.join(root, "motion-animations-catalog");
  if (path.resolve(outDir) !== path.resolve(defaultDir)) {
    console.warn("[catalog] CATALOG_OUT_DIR is set — writing catalog here (not under repo root):", outDir);
  }
}

if (motionsitesJsonEnvStale()) {
  console.warn(
    "[catalog] MOTIONSITES_JSON points to a missing file — ignoring it. Unset or fix:",
    process.env.MOTIONSITES_JSON
  );
}

const motionsitesPath = resolveMotionsitesJsonPath();

const RB_SEG = {
  TextAnimations: "text-animations",
  Components: "components",
  Backgrounds: "backgrounds",
  Animations: "animations",
};

function pascalToKebab(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

function reactBitsPreview(name, category) {
  const seg = RB_SEG[category] || "animations";
  return `https://reactbits.dev/${seg}/${pascalToKebab(name)}`;
}

function rbToAnimationTypes(category) {
  switch (category) {
    case "TextAnimations":
      return "text animation";
    case "Backgrounds":
      return "background animation";
    case "Components":
      return "special effects/component animation; element animation";
    default:
      return "element animation; special effects/component animation";
  }
}

function rbInteractive(category, name) {
  if (/Scroll|Hover|Proximity|Cursor|Variable|Menu|Dock|Carousel|Slider|Swap|Stepper/i.test(name)) return "yes";
  if (category === "Backgrounds") return "no";
  return "yes";
}

function inferMotionSitesInteractive(text) {
  const t = (text || "").toLowerCase();
  if (/no prompt|google ai studio/i.test(t)) return "no";
  if (/hover|scroll|carousel|toggle|hamburger|pointer|click|drag|scrub|pin\b|observer/i.test(t)) return "yes";
  return "no";
}

function lookFromPrompt(title, text) {
  const t = (text || "").slice(0, 400).replace(/\s+/g, " ").trim();
  if (!t || t.length < 20) return `${title} — layout/motion spec from MotionSites prompt export.`;
  return t.slice(0, 280) + (t.length > 280 ? "…" : "");
}

function styleFromPrompt(text) {
  const t = (text || "").toLowerCase();
  const bits = [];
  if (/dark|#000|bg-black/i.test(t)) bits.push("dark UI");
  if (/cinematic|film|letterbox/i.test(t)) bits.push("cinematic");
  if (/glass|backdrop|blur/i.test(t)) bits.push("glassmorphism");
  if (/minimal|clean/i.test(t)) bits.push("minimal");
  if (/playful|confetti|spring/i.test(t)) bits.push("playful motion");
  if (/luxury|serif|editorial/i.test(t)) bits.push("editorial");
  if (/saas|dashboard|product/i.test(t)) bits.push("SaaS marketing");
  return bits.length ? bits.join("; ") : "contemporary web landing / hero";
}

function loadMotionsites() {
  if (!motionsitesPath || !fs.existsSync(motionsitesPath)) {
    console.warn(
      "[catalog] MotionSites JSON not found. Place motionsites-free-prompts-full.json under designers-pandora-box/ or Mood to Motion/, or set MOTIONSITES_JSON / DESIGNERS_PANDORA_BOX. Candidates checked:",
      motionsitesJsonCandidates().slice(0, 8).join(" | ")
    );
    return [];
  }
  const raw = JSON.parse(fs.readFileSync(motionsitesPath, "utf8"));
  const prompts = Array.isArray(raw) ? raw : raw.prompts || [];
  return prompts;
}

function loadReactBitsIndex() {
  const mapPath = path.join(root, "public", "mood-to-motion-map.json");
  if (!fs.existsSync(mapPath)) {
    console.warn("[catalog] Run npm run build first — missing", mapPath);
    return [];
  }
  const data = JSON.parse(fs.readFileSync(mapPath, "utf8"));
  return data.reactBitsComponentIndex || [];
}

function rowToFlat(r) {
  return {
    id: r.id,
    source: r.source,
    title: r.title,
    animation_types: r.animation_types,
    motionsites_template_id: r.motionsites_template_id ?? "",
    motionsites_lane: r.motionsites_lane ?? "",
    motionsites_id: r.motionsites_id ?? "",
    prompt: r.prompt,
    code_usage: r.code_usage,
    code_javascript: r.code_javascript,
    code_css: r.code_css,
    interactive: r.interactive,
    preview_link: r.preview_link,
    look_description: r.look_description,
    style_description: r.style_description,
  };
}

function escapeCsvField(s) {
  if (s == null) return "";
  const str = String(s);
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function writeCsv(rows, filePath) {
  const maxCell = parseInt(process.env.CATALOG_CSV_MAX_CELL || "32000", 10);
  const clip = (s) => {
    const str = s == null ? "" : String(s);
    if (maxCell <= 0 || str.length <= maxCell) return str;
    return str.slice(0, maxCell) + "\n… [truncated for CSV cell limit; see JSON for full text]";
  };
  const headers = [
    "id",
    "source",
    "title",
    "animation_types",
    "motionsites_template_id",
    "motionsites_lane",
    "motionsites_id",
    "prompt",
    "code_usage",
    "code_javascript",
    "code_css",
    "interactive",
    "preview_link",
    "look_description",
    "style_description",
  ];
  const lines = [headers.join(",")];
  for (const r of rows) {
    const f = rowToFlat(r);
    const big = ["prompt", "code_usage", "code_javascript", "code_css"];
    for (const k of big) {
      if (f[k]) f[k] = clip(f[k]);
    }
    lines.push(headers.map((h) => escapeCsvField(f[h])).join(","));
  }
  fs.writeFileSync(filePath, lines.join("\n"), "utf8");
}

async function main() {
  const rows = [];
  const motionsites = loadMotionsites();
  const seenMs = new Set();

  let motionsitesExpandedRowCount = 0;
  for (const p of motionsites) {
    const id = p.id || p.slug;
    if (!id) continue;
    seenMs.add(id);
    const text = p.prompt_text || p.prompt || "";
    const expanded = expandMotionSitesToRows(text, id, p.title || id);
    for (const row of expanded) {
      row.motionsites_id = id;
      row.interactive = inferMotionSitesInteractive(text);
      row.look_description = lookFromPrompt(p.title || id, row.prompt);
      row.style_description = styleFromPrompt(text);
      rows.push(row);
      motionsitesExpandedRowCount += 1;
    }
  }

  const rbIndex = loadReactBitsIndex();
  for (const rb of rbIndex) {
    const name = rb.name;
    const cat = rb.category || "Animations";
    rows.push({
      id: `reactbits:${name}`,
      source: "reactbits.dev",
      title: name,
      animation_types: rbToAnimationTypes(cat),
      prompt: `React Bits (${cat}): ${rb.vibeHint || name}. TSX component — see install/copy on reactbits.dev.`,
      code_usage: "Follow React Bits get-started + component page; typically copy TSX into your React project.",
      code_javascript: `"use client" component from docs — imports framer-motion or motion as specified on page.`,
      code_css: "Tailwind classes + occasional global keyframes from snippet on component page.",
      interactive: rbInteractive(cat, name),
      preview_link: reactBitsPreview(name, cat),
      look_description: rb.vibeHint || `${name} — React Bits ${cat}.`,
      style_description: "React + Tailwind ecosystem; categories span text, UI blocks, and WebGL/canvas backgrounds.",
      _catalogVibeHint: rb.vibeHint || "",
    });
  }

  for (const r of gsapRows) {
    rows.push({
      id: `gsap:${r.slug}`,
      source: "gsap.com",
      title: r.title,
      animation_types: r.animation_types,
      prompt: r.prompt,
      code_usage: r.code_usage,
      code_javascript: r.code_javascript,
      code_css: r.code_css,
      interactive: r.interactive,
      preview_link: r.preview_link,
      look_description: r.look_description,
      style_description: r.style_description,
    });
  }

  for (const r of animeJsRows) {
    rows.push({
      id: `animejs:${r.slug}`,
      source: "animejs.com",
      title: r.title,
      animation_types: r.animation_types,
      prompt: r.prompt,
      code_usage: r.code_usage,
      code_javascript: r.code_javascript,
      code_css: r.code_css,
      interactive: r.interactive,
      preview_link: r.preview_link,
      look_description: r.look_description,
      style_description: r.style_description,
    });
  }

  for (const r of magicUiRows) {
    rows.push({
      id: `magicui:${r.slug}`,
      source: "magicui.design",
      title: r.title,
      animation_types: r.animation_types,
      prompt: r.prompt,
      code_usage: r.code_usage,
      code_javascript: r.code_javascript,
      code_css: r.code_css,
      interactive: r.interactive,
      preview_link: r.preview_link,
      look_description: r.look_description,
      style_description: r.style_description,
    });
  }

  for (const r of kokonutRows) {
    rows.push({
      id: `kokonutui:${r.slug}`,
      source: "kokonutui.com",
      title: r.title,
      animation_types: r.animation_types,
      prompt: r.prompt,
      code_usage: r.code_usage,
      code_javascript: r.code_javascript,
      code_css: r.code_css,
      interactive: r.interactive,
      preview_link: r.preview_link,
      look_description: r.look_description,
      style_description: r.style_description,
    });
  }

  for (const r of animateUiRows) {
    rows.push({
      id: `animate-ui:${r.slug}`,
      source: "animate-ui.com",
      title: r.title,
      animation_types: r.animation_types,
      prompt: r.prompt,
      code_usage: r.code_usage,
      code_javascript: r.code_javascript,
      code_css: r.code_css,
      interactive: r.interactive,
      preview_link: r.preview_link,
      look_description: r.look_description,
      style_description: r.style_description,
    });
  }

  /* Validate MotionSites index coverage */
  let indexIds = [];
  const indexPaths = motionsitesPath ? motionsitesIndexCandidates(motionsitesPath) : [];
  const indexPath = indexPaths.find((p) => fs.existsSync(p));
  if (indexPath) {
    indexIds = JSON.parse(fs.readFileSync(indexPath, "utf8")).map((x) => x.id);
  }
  const missing = indexIds.filter((id) => !seenMs.has(id));

  const enrichment = await enrichRegistryBackedRows(rows, {
    maxJavascriptChars: parseInt(process.env.CATALOG_MAX_JS_CHARS || "200000", 10) || 200000,
    maxCssChars: parseInt(process.env.CATALOG_MAX_CSS_CHARS || "120000", 10) || 120000,
  });

  for (const row of rows) {
    if (row._catalogVibeHint) {
      row.prompt += `\n\n**Motion hint (mood map):** ${row._catalogVibeHint}`;
      delete row._catalogVibeHint;
    }
  }

  const meta = {
    generatedAt: new Date().toISOString(),
    catalogOutputDir: outDir,
    designersPandoraBoxRoot: getDesignersPandoraBoxRoot(),
    motionsitesResolvedPath: motionsitesPath,
    motionsitesFileFound: motionsitesPath ? fs.existsSync(motionsitesPath) : false,
    motionsitesPromptCount: seenMs.size,
    motionsitesTemplateCount: seenMs.size,
    motionsitesExpandedRowCount,
    motionsitesIndexCount: indexIds.length,
    motionsitesMissingFromExport: missing,
    reactBitsCount: rbIndex.length,
    totalRows: rows.length,
    registryEnrichment: enrichment,
    notes: [
      "React Bits / Magic UI / Kokonut: prompt + code_* filled from official shadcn registry JSON (same source as doc “Code” tabs). Set ENRICH_REGISTRY=0 to skip network fetch.",
      "MotionSites: each template expands into one row per active lane (text / element / special effects / background) with lane-scoped prompt excerpts and fenced code attribution. Set MOTIONSITES_JSON or DESIGNERS_PANDORA_BOX so the export is found.",
      "CSV includes motionsites_template_id, motionsites_lane, motionsites_id (blank for non–MotionSites rows) so you can pivot/filter lanes in spreadsheets.",
      "CSV may truncate very long code cells (CATALOG_CSV_MAX_CELL); JSON always holds the full enriched strings (subject to CATALOG_MAX_JS_CHARS / CATALOG_MAX_CSS_CHARS).",
      "React Bits preview URLs use kebab-case paths — verify in browser (some components may move to Pro).",
      "Override output directory with CATALOG_OUT_DIR (absolute path) if the catalog should land outside this repo clone.",
    ],
  };

  fs.mkdirSync(outDir, { recursive: true });
  const jsonPath = path.join(outDir, "motion-animations-catalog.json");
  const csvPath = path.join(outDir, "motion-animations-catalog.csv");
  fs.writeFileSync(jsonPath, JSON.stringify({ meta, rows }, null, 2), "utf8");
  writeCsv(rows, csvPath);

  console.log("Wrote", jsonPath);
  console.log("Wrote", csvPath);
  console.log("meta:", JSON.stringify(meta, null, 2));
  if (missing.length) {
    console.error("[catalog] WARNING: index IDs missing from motionsites export:", missing);
    process.exitCode = 1;
  }
}

main().catch(function (err) {
  console.error(err);
  process.exitCode = 1;
});
