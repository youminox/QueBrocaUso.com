#!/usr/bin/env node
/**
 * Strict Quality & SEO Validator for QueBrocaUso.com Articles
 */
import fs from "node:fs";
import path from "node:path";
import { computeArticleWordCount } from "./rebuild-article-index.mjs";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const IMAGES_DIR = path.join(ROOT, "public", "images", "articles");

const BANNED_CLICHES = [
  "en el mundo actual",
  "en la era digital actual",
  "sumérgete en",
  "sumergete en",
  "ya seas un experto o un principiante",
  "en conclusión",
  "en conclusion",
  "es crucial destacar que",
];

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const planBySlug = new Map(plan.map((p) => [p.slug, p]));

const argSlugs = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const files = fs.existsSync(ARTICLES_DIR)
  ? fs
      .readdirSync(ARTICLES_DIR)
      .filter((f) => f.endsWith(".json"))
      .filter((f) => argSlugs.length === 0 || argSlugs.includes(f.replace(/\.json$/, "")))
      .sort()
  : [];

let failed = 0;
let passed = 0;
let minTxWc = Infinity;
let minInfoWc = Infinity;

for (const f of files) {
  const fp = path.join(ARTICLES_DIR, f);
  const a = JSON.parse(fs.readFileSync(fp, "utf8"));
  const p = planBySlug.get(a.slug);
  const errs = [];

  if (!p) errs.push("Slug not found in data/seo-plan.json");
  const wc = computeArticleWordCount(a);

  const minReq = a.type === "transactional" ? 1100 : 850;
  if (wc < minReq) errs.push(`Word count too low: ${wc} < ${minReq}`);
  if (a.type === "transactional" && wc < minTxWc) minTxWc = wc;
  if (a.type === "informational" && wc < minInfoWc) minInfoWc = wc;

  if (!a.directAnswer || a.directAnswer.split(/\s+/).length < 25) {
    errs.push("directAnswer missing or too short (< 25 words)");
  }

  if (!Array.isArray(a.sections) || a.sections.length < 3) {
    errs.push("Needs at least 3 structured sections");
  }

  if (!Array.isArray(a.faqs) || a.faqs.length < 3) {
    errs.push("Needs at least 3 FAQs");
  }

  if (!Array.isArray(a.products) || a.products.length < 1) {
    errs.push("Needs at least 1 real Amazon product card");
  } else {
    for (const prod of a.products) {
      if (!prod.queryES || !prod.queryUS) errs.push(`Product ${prod.name} missing queryES/queryUS`);
      if (!Array.isArray(prod.pros) || prod.pros.length < 2) errs.push(`Product ${prod.name} missing pros`);
      if (!Array.isArray(prod.cons) || prod.cons.length < 1) errs.push(`Product ${prod.name} missing cons`);
    }
    if (a.type === "transactional" && a.transactionalSubtype !== "vs-comparison" && a.products.length < 3) {
      errs.push(`Transactional ${a.transactionalSubtype} should compare >= 3 products (found ${a.products.length})`);
    }
    if (a.type === "transactional" && a.transactionalSubtype === "vs-comparison" && a.products.length < 2) {
      errs.push("vs-comparison needs >= 2 products");
    }
  }

  const hasTable =
    Boolean(a.comparisonTable?.rows?.length) ||
    (a.sections || []).some((s) => Boolean(s.table?.rows?.length));
  if (!hasTable) errs.push("Missing HTML comparison/data table");

  const rawText = JSON.stringify(a).toLowerCase();
  for (const cliche of BANNED_CLICHES) {
    if (rawText.includes(cliche)) errs.push(`Contains banned AI cliché: "${cliche}"`);
  }

  if (a.type === "informational" && (a.requiresImage || a.image)) {
    errs.push("Informational article MUST NOT have image");
  }
  if (p?.requiresImage) {
    const imgFile = path.join(IMAGES_DIR, `${a.slug}.webp`);
    if (!fs.existsSync(imgFile)) {
      errs.push(`Missing required image file: public/images/articles/${a.slug}.webp`);
    } else {
      const sz = fs.statSync(imgFile).size;
      if (sz >= 100 * 1024) errs.push(`Image >= 100 KB (${(sz / 1024).toFixed(1)} KB)`);
    }
  }

  for (const rel of a.relatedSlugs || []) {
    const target = planBySlug.get(rel);
    if (!target) errs.push(`Unknown relatedSlug: ${rel}`);
    else if (p && target.releaseAt > p.releaseAt) {
      errs.push(`Future relatedSlug ${rel} (${target.releaseAt}) > own (${p.releaseAt})`);
    }
  }

  if (errs.length > 0) {
    failed++;
    console.error(`[FAIL] ${a.slug} (${a.type}, ${wc}w):`);
    for (const e of errs) console.error(`   - ${e}`);
  } else {
    passed++;
  }
}

console.log(
  `\nValidated ${files.length} article(s): ${passed} passed, ${failed} failed | Min TX words: ${
    minTxWc === Infinity ? "n/a" : minTxWc
  } | Min INFO words: ${minInfoWc === Infinity ? "n/a" : minInfoWc}`
);
if (failed > 0) process.exit(1);
