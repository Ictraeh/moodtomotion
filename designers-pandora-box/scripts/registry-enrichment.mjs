/**
 * Fills prompt + code_* columns from official shadcn-style registry JSON
 * (same payloads the doc sites use — no headless browser).
 *
 * React Bits: raw GitHub public/r/{Component}-{variant}.json
 * Magic UI:   https://magicui.design/r/{slug}.json
 * Kokonut UI: https://kokonutui.com/r/{slug}.json
 */
const RB_REGISTRY_BASE =
  "https://raw.githubusercontent.com/DavidHDev/react-bits/main/public/r";
const RB_VARIANTS = ["TS-TW", "JS-TW", "TS-CSS", "JS-CSS"];

const FETCH_TIMEOUT_MS = 20000;

async function fetchJson(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

function splitRegistryFiles(files) {
  let js = "";
  let css = "";
  for (const f of files || []) {
    const p = f.path || "";
    const c = f.content || "";
    if (!c) continue;
    if (/\.css$/i.test(p)) {
      css += `/* ${p} */\n${c}\n\n`;
    } else if (/\.(tsx|jsx|ts|js|mjs)$/i.test(p)) {
      js += `// --- ${p} ---\n${c}\n\n`;
    }
  }
  return { js: js.trim(), css: css.trim() };
}

function truncate(str, max) {
  if (str == null) return "";
  if (max <= 0 || str.length <= max) return str;
  return str.slice(0, max) + "\n\n… [truncated]";
}

export async function fetchReactBitsRegistry(componentName) {
  for (const v of RB_VARIANTS) {
    const url = `${RB_REGISTRY_BASE}/${componentName}-${v}.json`;
    const data = await fetchJson(url);
    if (data && data.files && data.files.length) {
      return { data, variant: v, registryUrl: url };
    }
  }
  return null;
}

export async function fetchMagicUiRegistry(slug) {
  const url = `https://magicui.design/r/${slug}.json`;
  const data = await fetchJson(url);
  if (data && data.files && data.files.length) return { data, registryUrl: url };
  return null;
}

export async function fetchKokonutRegistry(slug) {
  const url = `https://kokonutui.com/r/${slug}.json`;
  const data = await fetchJson(url);
  if (data && data.files && data.files.length) return { data, registryUrl: url };
  return null;
}

function applyRegistryPayload(row, data, opts) {
  const { js, css } = splitRegistryFiles(data.files);
  const deps = (data.dependencies || []).filter(Boolean);
  const title = data.title || row.title;
  const desc = data.description || "";

  row.prompt = [
    title && `# ${title}`,
    desc,
    deps.length && `**Dependencies:** ${deps.join(", ")}`,
    opts.registryUrl && `**Registry:** ${opts.registryUrl}`,
    row.preview_link && `**Docs / preview:** ${row.preview_link}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  row.code_usage = [
    opts.installLine,
    deps.length && `Peer / npm deps: ${deps.join(", ")}`,
    "Paste files from registry JSON or use shadcn CLI add above.",
  ]
    .filter(Boolean)
    .join("\n");

  row.code_javascript = js || row.code_javascript;
  if (css) {
    row.code_css = css;
  } else if (js) {
    row.code_css =
      "(No separate .css file in this registry bundle — styles are Tailwind / motion in the TSX, or global utilities.)";
  }
}

export async function enrichCatalogRow(row, options) {
  const maxJs = options?.maxJavascriptChars ?? 120000;
  const maxCss = options?.maxCssChars ?? 80000;

  if (row.source === "reactbits.dev") {
    const name = row.title;
    const hit = await fetchReactBitsRegistry(name);
    if (!hit) return { ok: false, reason: "no registry json" };
    const install = `npx shadcn@latest add @react-bits/${hit.data.name}`;
    applyRegistryPayload(row, hit.data, {
      installLine: install,
      registryUrl: hit.registryUrl,
    });
    row.code_javascript = truncate(row.code_javascript, maxJs);
    row.code_css = truncate(row.code_css, maxCss);
    return { ok: true };
  }

  if (row.source === "magicui.design") {
    const slug = row.id.replace(/^magicui:/, "");
    const hit = await fetchMagicUiRegistry(slug);
    if (!hit) return { ok: false, reason: "no registry json" };
    const install = `npx shadcn@latest add @magicui/${slug}`;
    applyRegistryPayload(row, hit.data, {
      installLine: install,
      registryUrl: hit.registryUrl,
    });
    row.code_javascript = truncate(row.code_javascript, maxJs);
    row.code_css = truncate(row.code_css, maxCss);
    return { ok: true };
  }

  if (row.source === "kokonutui.com") {
    const slug = row.id.replace(/^kokonutui:/, "");
    const hit = await fetchKokonutRegistry(slug);
    if (!hit) return { ok: false, reason: "no registry json" };
    const install = `npx shadcn@latest add @kokonutui/${slug}`;
    applyRegistryPayload(row, hit.data, {
      installLine: install,
      registryUrl: hit.registryUrl,
    });
    row.code_javascript = truncate(row.code_javascript, maxJs);
    row.code_css = truncate(row.code_css, maxCss);
    return { ok: true };
  }

  return { ok: false, reason: "not enrichable" };
}

/**
 * Network I/O: one registry fetch per row (batched).
 */
export async function enrichRegistryBackedRows(rows, options) {
  if (process.env.ENRICH_REGISTRY === "0" || process.env.ENRICH_REGISTRY === "false") {
    return { skipped: true, enriched: 0, failed: 0, total: 0 };
  }

  const concurrency = Math.max(1, Math.min(12, parseInt(process.env.ENRICH_CONCURRENCY || "8", 10) || 8));
  const targets = rows.filter((r) =>
    ["reactbits.dev", "magicui.design", "kokonutui.com"].includes(r.source)
  );

  let enriched = 0;
  let failed = 0;

  for (let off = 0; off < targets.length; off += concurrency) {
    const chunk = targets.slice(off, off + concurrency);
    const results = await Promise.all(chunk.map((row) => enrichCatalogRow(row, options)));
    for (const r of results) {
      if (r.ok) enriched++;
      else failed++;
    }
  }

  return { skipped: false, enriched, failed, total: targets.length };
}
