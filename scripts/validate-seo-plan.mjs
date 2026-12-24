#!/usr/bin/env node
/**
 * Deep SEO & Anti-Cannibalization Audit over data/seo-plan.json
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

const VALID_SUBTYPES = new Set(["single-product", "brand", "product-type", "top-ranking", "vs-comparison"]);
const errors = [];

if (plan.length !== 300) errors.push(`Total must be 300, got ${plan.length}`);
const tx = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
if (tx.length !== 160) errors.push(`Transactional must be 160, got ${tx.length}`);
if (info.length !== 140) errors.push(`Informational must be 140, got ${info.length}`);

const subtypeCounts = {};
for (const item of tx) {
  if (!VALID_SUBTYPES.has(item.transactionalSubtype)) {
    errors.push(`Invalid subtype on ${item.slug}: ${item.transactionalSubtype}`);
  }
  subtypeCounts[item.transactionalSubtype] = (subtypeCounts[item.transactionalSubtype] || 0) + 1;
  if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length < 2) {
    errors.push(`Transactional ${item.slug} missing >= 2 real Amazon models`);
  }
}

const imgs = plan.filter((p) => p.requiresImage === true);
if (imgs.length !== 20) errors.push(`requiresImage count must be 20, got ${imgs.length}`);
for (const img of imgs) {
  if (img.type !== "transactional") errors.push(`Image on non-transactional ${img.slug}`);
  if (img.seoStatus !== "indexed") errors.push(`Image item ${img.slug} must be Day-1 indexed`);
  if (!img.uniqueVisualBrief) errors.push(`Image item ${img.slug} missing uniqueVisualBrief`);
}
if (info.some((i) => i.requiresImage)) errors.push("Informational item cannot have requiresImage:true");

const indexed = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");
if (indexed.length !== 60) errors.push(`Indexed Day-1 must be 60 (20%), got ${indexed.length}`);
if (vault.length !== 240) errors.push(`Vault must be 240 (80%), got ${vault.length}`);

// Cluster coverage on Day 1
const day1ByCluster = {};
for (const it of indexed) day1ByCluster[it.cluster] = (day1ByCluster[it.cluster] || 0) + 1;
for (const [cl, cnt] of Object.entries(day1ByCluster)) {
  if (cnt < 3) errors.push(`Cluster ${cl} has only ${cnt} Day-1 indexed items (< 3)`);
}

// Vault daily rate check (no spikes > 2/day, no same-cluster same-day collisions)
const byDate = {};
for (const it of vault) {
  byDate[it.releaseAt] = byDate[it.releaseAt] || [];
  byDate[it.releaseAt].push(it);
}
for (const [dt, items] of Object.entries(byDate)) {
  if (items.length > 2) errors.push(`Spike on ${dt}: ${items.length} items`);
  if (items.length === 2 && items[0].cluster === items[1].cluster) {
    errors.push(`Same-cluster collision on ${dt}: ${items[0].cluster}`);
  }
}

// Uniqueness checks
const slugs = new Set();
const titles = new Set();
const descs = new Set();
const kws = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));

for (const it of plan) {
  if (slugs.has(it.slug)) errors.push(`Duplicate slug: ${it.slug}`);
  slugs.add(it.slug);
  const tNorm = it.title.toLowerCase().trim();
  if (titles.has(tNorm)) errors.push(`Duplicate title: ${it.title}`);
  titles.add(tNorm);
  const dNorm = it.metaDescription.toLowerCase().trim();
  if (descs.has(dNorm)) errors.push(`Duplicate metaDescription on ${it.slug}`);
  descs.add(dNorm);
  const kNorm = it.primaryKeyword.toLowerCase().trim();
  if (kws.has(kNorm)) errors.push(`Duplicate primaryKeyword: ${it.primaryKeyword}`);
  kws.add(kNorm);

  // Temporal interlinking check
  if (!Array.isArray(it.relatedClusterSlugs) || it.relatedClusterSlugs.length < 3) {
    errors.push(`Too few relatedClusterSlugs on ${it.slug}`);
  }
  for (const rel of it.relatedClusterSlugs || []) {
    const target = bySlug.get(rel);
    if (!target) errors.push(`Missing related slug ${rel} on ${it.slug}`);
    else if (target.releaseAt > it.releaseAt) {
      errors.push(`Future link on ${it.slug} (${it.releaseAt}) -> ${rel} (${target.releaseAt})`);
    }
  }
}

if (errors.length > 0) {
  console.error("SEO PLAN VALIDATION FAILED:");
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}

console.log("=== SEO PLAN AUDIT PASSED (0% Cannibalization, 0 Future Links, 0 Orphan Risk) ===");
console.log(`Total: ${plan.length} | TX: ${tx.length} | INFO: ${info.length} | Photos: ${imgs.length}`);
console.log("Transactional Subtypes:", subtypeCounts);
console.log("Day-1 Indexed per cluster:", day1ByCluster);
console.log(`Vault dates: ${Object.keys(byDate).sort()[0]} .. ${Object.keys(byDate).sort().pop()} (${Object.keys(byDate).length} days × 2/day)`);
