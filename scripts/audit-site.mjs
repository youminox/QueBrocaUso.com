#!/usr/bin/env node
/**
 * Full SEO & Build Integrity Audit for QueBrocaUso.com
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");
const IMAGES_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
const webps = fs.existsSync(IMAGES_DIR)
  ? fs.readdirSync(IMAGES_DIR).filter((f) => f.endsWith(".webp"))
  : [];

const errors = [];

if (plan.length !== 300) errors.push(`Expected 300 plan entries, got ${plan.length}`);
if (index.length !== 300) errors.push(`Expected 300 built articles in index, got ${index.length}`);
const pending = plan.filter((p) => p.status !== "completed");
if (pending.length > 0) errors.push(`${pending.length} articles still pending`);

if (webps.length !== 20) errors.push(`Expected exactly 20 WebP images, got ${webps.length}`);
for (const w of webps) {
  const sz = fs.statSync(path.join(IMAGES_DIR, w)).size;
  if (sz >= 100 * 1024) errors.push(`Image ${w} is ${(sz / 1024).toFixed(1)} KB (>= 100 KB)`);
}

if (!fs.existsSync(USED_PROMPTS_PATH)) {
  errors.push("Missing data/used-image-prompts.json");
} else {
  const prompts = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
  const sigs = new Set(prompts.map((p) => p.signature));
  if (prompts.length !== 20 || sigs.size !== 20) {
    errors.push(`Expected 20 unique image prompt signatures, got ${prompts.length} (${sigs.size} unique)`);
  }
}

const indexedCount = index.filter((a) => a.seoStatus === "indexed").length;
const vaultCount = index.filter((a) => a.seoStatus === "vault").length;
if (indexedCount !== 60 || vaultCount !== 240) {
  errors.push(`Expected 60 indexed + 240 vault, got ${indexedCount} indexed + ${vaultCount} vault`);
}

// Verify owner page compliance
const ownerSrc = fs.readFileSync(path.join(ROOT, "src/app/carlos-eden-lingan-borja/page.tsx"), "utf8");
if (!ownerSrc.includes("Charlie Lingan")) errors.push("Owner page missing Charlie Lingan");
if (!ownerSrc.includes("https://charlielingan.com")) errors.push("Owner page missing charlielingan.com link");
if (!ownerSrc.includes("You Minox") || !ownerSrc.includes("Venzzio") || !ownerSrc.includes("Proflimsa")) {
  errors.push("Owner page missing business ventures mention");
}

// Verify footer exact ownership text
const footerSrc = fs.readFileSync(path.join(ROOT, "src/components/Footer.tsx"), "utf8");
if (!footerSrc.includes("Esta web es Propiedad de") || !footerSrc.includes("/carlos-eden-lingan-borja/")) {
  errors.push("Footer missing required ownership text or link");
}

// Verify Amazon tags
const amzSrc = fs.readFileSync(path.join(ROOT, "src/lib/amazon.ts"), "utf8");
if (!amzSrc.includes("charlielingan-20") || !amzSrc.includes("charlielingan-21")) {
  errors.push("Missing Amazon affiliate tags");
}

if (errors.length > 0) {
  console.error("AUDIT FAILED:");
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}

console.log("=== QueBrocaUso.com FULL AUDIT PASSED ===");
console.log(`Articles: ${index.length}/300 | Indexed Day-1: ${indexedCount} | Vault ISR: ${vaultCount} | WebP <100KB: ${webps.length}/20`);
