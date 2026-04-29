/**
 * After generate-mood-to-motion-map.mjs: write public/index.html from root mood-motion-demo.html
 * with fetch paths suited to Vercel (document root = public/).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
fs.mkdirSync(publicDir, { recursive: true });

const src = path.join(root, "mood-motion-demo.html");
if (!fs.existsSync(src)) throw new Error("[finish-public] Missing mood-motion-demo.html at repo root");

let html = fs.readFileSync(src, "utf8");
html = html.replace(
  'const DATA_URL = "public/mood-to-motion-map.json";',
  'const DATA_URL = "mood-to-motion-map.json";'
);
html = html.replace(
  'Serve: <code>python3 serve-local.py</code> → <a href="/mood-motion-demo.html">/mood-motion-demo.html</a>. Data:',
  'Serve: <code>npm run build && python3 serve-local.py</code> → <a href="/">/</a>. Data:'
);
html = html.replace(
  '<a href="/public/mood-to-motion-map.json">/public/mood-to-motion-map.json</a>',
  '<a href="/mood-to-motion-map.json">/mood-to-motion-map.json</a>'
);
html = html.replaceAll('href="/public/mood-to-motion-map.json"', 'href="/mood-to-motion-map.json"');
html = html.replace("npm run map:mood", "npm run build");

fs.writeFileSync(path.join(publicDir, "index.html"), html, "utf8");
console.log("Wrote public/index.html (from mood-motion-demo.html)");
