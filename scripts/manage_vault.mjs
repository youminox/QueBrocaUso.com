#!/usr/bin/env node
/**
 * ISR Vault CLI Manager for QueBrocaUso.com
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const IMAGES_DIR = path.join(ROOT, "public", "images", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const todayIso = new Date().toISOString().slice(0, 10);

const args = process.argv.slice(2);
const cmd = args[0] || "status";

if (cmd === "status") {
  let active = 0;
  let scheduled = 0;
  let completed = 0;
  const byMonth = {};

  for (const item of plan) {
    if (item.status === "completed") completed++;
    const isActive = item.seoStatus === "indexed" || (item.seoStatus === "vault" && todayIso >= item.releaseAt);
    if (isActive) active++;
    else {
      scheduled++;
      const ym = item.releaseAt.slice(0, 7);
      byMonth[ym] = (byMonth[ym] || 0) + 1;
    }
  }

  const webpFiles = fs.existsSync(IMAGES_DIR)
    ? fs.readdirSync(IMAGES_DIR).filter((f) => f.endsWith(".webp"))
    : [];
  const over100k = webpFiles.filter((f) => fs.statSync(path.join(IMAGES_DIR, f)).size >= 100 * 1024);

  console.log(`=== QueBrocaUso.com ISR Vault Status (${todayIso}) ===`);
  console.log(`Total plan: ${plan.length} | Completed on disk: ${completed}/${plan.length}`);
  console.log(`Active & Indexable now: ${active} | Scheduled in Vault (noindex): ${scheduled}`);
  console.log(`WebP images on disk: ${webpFiles.length}/20 (>=100KB violations: ${over100k.length})`);
  console.log("Upcoming Vault Schedule by YYYY-MM:", byMonth);
} else if (cmd === "release") {
  const idx = args.indexOf("--count");
  const count = idx >= 0 ? Number(args[idx + 1]) : 5;
  if (!Number.isInteger(count) || count <= 0) {
    console.error("Provide a valid positive integer: release --count N");
    process.exit(1);
  }

  const candidates = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  for (const c of candidates) {
    c.seoStatus = "indexed";
    c.releaseAt = todayIso;
    const fp = path.join(ARTICLES_DIR, `${c.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = todayIso;
      art.publishedAt = todayIso;
      art.updatedAt = todayIso;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }

  const lines = ["[", ...plan.map((obj, i) => `  ${JSON.stringify(obj)}${i < plan.length - 1 ? "," : ""}`), "]"];
  fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");
  execFileSync("node", [path.join(ROOT, "scripts", "rebuild-article-index.mjs")], { stdio: "inherit" });
  console.log(`Released ${candidates.length} vault articles to indexed (${todayIso}).`);
} else {
  console.error("Unknown command. Use: status | release --count N");
  process.exit(1);
}
