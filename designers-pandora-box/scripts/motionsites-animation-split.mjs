/**
 * Splits MotionSites prompt_text into up to four catalog rows:
 * text animation | element animation | special effects/component animation | background animation
 *
 * Heuristic scoring on paragraphs + fenced code blocks; no network.
 */

const LANES = /** @type {const} */ (["text", "element", "fx", "bg"]);

const LANE_TO_TYPE = {
  text: "text animation",
  element: "element animation",
  fx: "special effects/component animation",
  bg: "background animation",
};

const LANE_TO_SLUG = {
  text: "text-animation",
  element: "element-animation",
  fx: "special-effects",
  bg: "background-animation",
};

function scoreText(p) {
  const s = p.toLowerCase();
  let n = 0;
  if (/typograph|headline|h1|h2|h3|title|font|character|split\b|marquee|scrambl|reveal|glimmer|typewriter|shuffle|italic|wordspull|animatedheading|sliding number|kinetic|glyph|letter/i.test(s)) n += 3;
  if (/text-|text\b|subtext|paragraph|copy|cta copy|description/i.test(s)) n += 1;
  return n;
}

function scoreElement(p) {
  const s = p.toLowerCase();
  let n = 0;
  if (/@keyframes|\.animate-|animate-|fade-rise|fade in|stagger|translate|opacity:|transform:|transition:|duration-|easing|gsap\.|timeline|framer|motion\.|whileinview|useinview|animatepresence|scroll|entrance|exit/i.test(s)) n += 2;
  if (/section \d|layout|grid|flex|hero content|inner|container|padding|rounded|aspect-/i.test(s)) n += 1;
  return n;
}

function scoreFx(p) {
  const s = p.toLowerCase();
  let n = 0;
  if (/button|cta|nav|navigation|hover:|whilehover|whiletap|click|carousel|modal|tabs|hamburger|menu|dock|ripple|pointer|interactive|toggle|primarybutton|solidbutton|lucide-react/i.test(s)) n += 3;
  if (/liquid-glass|backdrop|navbar|pill|icon row|social icon/i.test(s)) n += 1;
  return n;
}

function scoreBg(p) {
  const s = p.toLowerCase();
  let n = 0;
  if (/video|background|object-cover|hls|mux|cloudfront|mesh|aurora|noise|gradient overlay|parallax|texture overlay|blob|particles|fullscreen|full-screen|playsinline|autoplay/i.test(s)) n += 3;
  if (/overlay|vignette|backdrop|z-0|inset-0/i.test(s)) n += 1;
  return n;
}

function paragraphLaneStrict(p) {
  const scores = {
    text: scoreText(p),
    element: scoreElement(p),
    fx: scoreFx(p),
    bg: scoreBg(p),
  };
  const max = Math.max(scores.text, scores.element, scores.fx, scores.bg);
  if (max < 2) return null;
  const winners = LANES.filter((l) => scores[l] === max);
  const order = ["bg", "text", "fx", "element"];
  for (const l of order) {
    if (winners.indexOf(l) !== -1) return l;
  }
  return null;
}

function bestLaneForParagraph(p) {
  const strict = paragraphLaneStrict(p);
  if (strict) return strict;
  const scores = {
    text: scoreText(p),
    element: scoreElement(p),
    fx: scoreFx(p),
    bg: scoreBg(p),
  };
  const max = Math.max(scores.text, scores.element, scores.fx, scores.bg);
  if (max <= 0) return "element";
  const winners = LANES.filter((l) => scores[l] === max);
  const order = ["bg", "text", "fx", "element"];
  for (const l of order) {
    if (winners.indexOf(l) !== -1) return l;
  }
  return "element";
}

/**
 * Which animation lanes this template materially includes (whole-doc signals).
 * One row per active lane so a rich hero can produce up to four rows.
 */
function detectActiveLanes(fullText) {
  const low = (fullText || "").toLowerCase();
  const active = new Set();
  if (/video|cloudfront|mux\.com|hls|m3u8|background video|playsinline|object-cover.*video|fullscreen.*video/i.test(low)) {
    active.add("bg");
  }
  if (
    /character|typograph|h1\b|h2\b|heading|marquee|split\b|shuffle|wordspull|animatedheading|sliding number|kinetic type|@import url\(['"]?https:\/\/fonts/i.test(
      low
    )
  ) {
    active.add("text");
  }
  if (/nav|navigation|button|cta|hover:|whilehover|whiletap|carousel|hamburger|modal|tabs|dock|ripple|pointer|interactive|toggle|primarybutton|solidbutton/i.test(low)) {
    active.add("fx");
  }
  if (/@keyframes|\.animate-|fade-rise|animatepresence|whileinview|useinview|gsap|framer|stagger|translatey|translatex|opacity:\s*0|requestanimationframe/i.test(low)) {
    active.add("element");
  }
  const paras = (fullText || "").split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  for (const p of paras) {
    const lane = paragraphLaneStrict(p);
    if (lane) active.add(lane);
  }
  if (active.size === 0) active.add("element");
  return active;
}

function extractFences(text) {
  const out = [];
  const re = /```(\w+)?\s*\n([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(text))) {
    out.push({ lang: (m[1] || "").toLowerCase(), body: m[2].trim() });
  }
  return out;
}

function fenceLane(f) {
  const b = f.body.toLowerCase();
  const lang = f.lang;
  if (lang === "css" || lang === "scss") {
    if (/video|background|overlay|gradient|@keyframes fade|blur|mesh|noise/i.test(b)) return "bg";
    if (/button|nav|hover|\.liquid-glass|cta/i.test(b)) return "fx";
    if (/@keyframes|\.animate-|translate|opacity|transform/i.test(b)) return "element";
    return "element";
  }
  if (/tsx?|jsx?|javascript|ts|js/.test(lang)) {
    if (/usestate|onclick|button|carousel|modal|hamburger|menu/i.test(b)) return "fx";
    if (/split|character|text|heading|marquee/i.test(b)) return "text";
    return "element";
  }
  return "element";
}

function buildParagraphsByLane(fullText) {
  const paras = (fullText || "").split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  const by = { text: [], element: [], fx: [], bg: [] };
  for (const p of paras) {
    by[bestLaneForParagraph(p)].push(p);
  }
  return by;
}

function buildCodeByLane(fences) {
  const js = { text: [], element: [], fx: [], bg: [] };
  const css = { text: [], element: [], fx: [], bg: [] };
  for (const f of fences) {
    const lane = fenceLane(f);
    const isCss = f.lang === "css" || f.lang === "scss" || (!f.lang && /^\s*[.#[]/.test(f.body));
    if (isCss) css[lane].push(`/* ${f.lang || "css"} */\n${f.body}`);
    else js[lane].push(`// ${f.lang || "code"}\n${f.body}`);
  }
  return { js, css };
}

/**
 * @param {string} fullText
 * @param {string} templateId motionsites id
 * @param {string} title human title
 */
export function expandMotionSitesToRows(fullText, templateId, title) {
  const active = detectActiveLanes(fullText);
  const ordered = LANES.filter((l) => active.has(l));
  const byPara = buildParagraphsByLane(fullText);
  const fences = extractFences(fullText);
  const { js, css } = buildCodeByLane(fences);

  const baseTitle = title || templateId;

  return ordered.map((lane) => {
    const parts = byPara[lane];
    const header = `[MotionSites · ${LANE_TO_TYPE[lane]} — excerpt from template "${baseTitle}" (id: ${templateId})]\n\n`;
    const body =
      parts.length > 0
        ? parts.join("\n\n")
        : `(No paragraph scored primarily for this lane; full template still contains this motion type — see full export or motionsites.ai.)\n\n` +
          (fullText || "").slice(0, 1200) +
          ((fullText || "").length > 1200 ? "\n…" : "");

    const prompt = header + body;

    const jsJoin = js[lane].join("\n\n").trim();
    const cssJoin = css[lane].join("\n\n").trim();

    return {
      id: `motionsites:${templateId}:${LANE_TO_SLUG[lane]}`,
      source: "motionsites.ai",
      title: `${baseTitle} · ${LANE_TO_TYPE[lane]}`,
      animation_types: LANE_TO_TYPE[lane],
      prompt,
      code_usage:
        `Implement this lane inside the same React/Vite/Tailwind project as the full MotionSites prompt (template id: ${templateId}). ` +
        `Cross-reference other lanes: motionsites:${templateId}:… rows share one build spec.`,
      code_javascript:
        jsJoin ||
        "— (No fenced JS/TS block attributed to this lane; search full template prompt_text or implement from prose.)",
      code_css:
        cssJoin ||
        "— (No fenced CSS block attributed to this lane; search full template for @keyframes / .liquid-glass.)",
      interactive: /hover|click|scroll|toggle|carousel|hamburger|pointer|drag|scrub/i.test(prompt) ? "yes" : "no",
      preview_link: "https://motionsites.ai/",
      look_description: (parts[0] || body).slice(0, 280).replace(/\s+/g, " ") + (body.length > 280 ? "…" : ""),
      style_description: "MotionSites.ai template export",
      motionsites_template_id: templateId,
      motionsites_lane: LANE_TO_SLUG[lane],
    };
  });
}
