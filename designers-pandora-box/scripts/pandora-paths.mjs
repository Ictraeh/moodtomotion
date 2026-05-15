/**
 * Designer’s Pandora Box — shared filesystem layout for moodtomotion tooling.
 *
 * Resolution order for the “Pandora” data root:
 * 1. DESIGNERS_PANDORA_BOX (absolute path)
 * 2. If the repo folder name matches *pandora* (e.g. designers-pandora-box), use repo root as the bundle root
 * 3. Else <repo>/designers-pandora-box/ when that directory exists
 * 4. Walk parents for a folder whose name matches *pandora*
 * 5. Fallback: <repo>/designers-pandora-box (expected for older layouts)
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const repoRoot = path.join(__dirname, "..");

export function getDesignersPandoraBoxRoot() {
  if (process.env.DESIGNERS_PANDORA_BOX) {
    return path.resolve(process.env.DESIGNERS_PANDORA_BOX);
  }
  const base = path.basename(repoRoot);
  if (/pandora/i.test(base)) {
    return repoRoot;
  }
  const inRepo = path.join(repoRoot, "designers-pandora-box");
  if (fs.existsSync(inRepo)) {
    return inRepo;
  }
  for (let dir = path.dirname(repoRoot); dir !== path.dirname(dir); dir = path.dirname(dir)) {
    if (/pandora/i.test(path.basename(dir))) {
      return dir;
    }
  }
  return inRepo;
}

/** MotionSites exports: prefer MOTIONSITES_JSON (only if that file exists), then repo / Pandora / parent paths. */
export function motionsitesJsonCandidates() {
  const pandora = getDesignersPandoraBoxRoot();
  const parent = path.dirname(repoRoot);
  const envRaw = (process.env.MOTIONSITES_JSON || "").trim();
  const envResolved = envRaw ? path.resolve(envRaw) : "";
  const envOk = envResolved && fs.existsSync(envResolved) ? envResolved : "";
  return [
    envOk || null,
    path.join(repoRoot, "motionsites-free-prompts-full.json"),
    path.join(repoRoot, "motionsites", "motionsites-free-prompts-full.json"),
    path.join(pandora, "Mood to Motion", "motionsites", "motionsites-free-prompts-full.json"),
    path.join(pandora, "Mood to Motion", "motionsites-free-prompts-full.json"),
    path.join(pandora, "motionsites", "motionsites-free-prompts-full.json"),
    path.join(pandora, "motionsites-free-prompts-full.json"),
    path.join(pandora, "motionsites", "motionsites-free-prompts.json"),
    path.join(pandora, "motionsites-free-prompts.json"),
    path.join(parent, "motionsites", "motionsites-free-prompts-full.json"),
    path.join(parent, "motionsites-free-prompts-full.json"),
    path.join(parent, "motionsites", "motionsites-free-prompts.json"),
    path.join(parent, "motionsites-free-prompts.json"),
    path.join(repoRoot, "designers-pandora-box", "motionsites", "motionsites-free-prompts-full.json"),
    path.join(repoRoot, "designers-pandora-box", "motionsites-free-prompts-full.json"),
  ].filter(Boolean);
}

/** True when MOTIONSITES_JSON is set but does not point to an existing file (stale shell export). */
export function motionsitesJsonEnvStale() {
  const raw = (process.env.MOTIONSITES_JSON || "").trim();
  if (!raw) return false;
  return !fs.existsSync(path.resolve(raw));
}

export function resolveFirstExisting(paths) {
  for (const p of paths) {
    if (p && fs.existsSync(p)) return p;
  }
  return null;
}

export function resolveMotionsitesJsonPath() {
  return resolveFirstExisting(motionsitesJsonCandidates());
}

export function motionsitesIndexCandidates(motionsitesJsonPath) {
  if (!motionsitesJsonPath) return [];
  const dir = path.dirname(motionsitesJsonPath);
  return [path.join(dir, "motionsites-free-prompts-index.json")];
}
