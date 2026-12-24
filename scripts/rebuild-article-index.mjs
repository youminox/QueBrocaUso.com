#!/usr/bin/env node
/**
 * Scans src/content/articles/*.json, computes exact word counts, writes lightweight
 * data/article-index.json DTOs, and updates status="completed" in data/seo-plan.json.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

function countWordsInText(str) {
  if (!str || typeof str !== "string") return 0;
  const cleaned = str.replace(/<[^>]+>/g, " ").trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function computeArticleWordCount(a) {
  let words = 0;
  words += countWordsInText(a.title);
  words += countWordsInText(a.directAnswer);
  if (a.comparisonTable) {
    words += countWordsInText(a.comparisonTable.caption);
    for (const h of a.comparisonTable.headers || []) words += countWordsInText(h);
    for (const row of a.comparisonTable.rows || []) {
      for (const cell of row) words += countWordsInText(cell);
    }
  }
  for (const p of a.products || []) {
    words += countWordsInText(p.name);
    words += countWordsInText(p.bestFor);
    words += countWordsInText(p.analysis);
    for (const s of p.keySpecs || []) words += countWordsInText(s);
    for (const s of p.pros || []) words += countWordsInText(s);
    for (const s of p.cons || []) words += countWordsInText(s);
  }
  for (const sec of a.sections || []) {
    words += countWordsInText(sec.heading);
    for (const p of sec.paragraphs || []) words += countWordsInText(p);
    for (const b of sec.bullets || []) words += countWordsInText(b);
    if (sec.callout) {
      words += countWordsInText(sec.callout.label);
      words += countWordsInText(sec.callout.text);
    }
    if (sec.table) {
      words += countWordsInText(sec.table.caption);
      for (const h of sec.table.headers || []) words += countWordsInText(h);
      for (const row of sec.table.rows || []) {
        for (const cell of row) words += countWordsInText(cell);
      }
    }
  }
  if (a.buyersGuide) {
    words += countWordsInText(a.buyersGuide.heading);
    for (const p of a.buyersGuide.paragraphs || []) words += countWordsInText(p);
  }
  for (const f of a.faqs || []) {
    words += countWordsInText(f.question);
    words += countWordsInText(f.answer);
  }
  return words;
}

function main() {
  fs.mkdirSync(ARTICLES_DIR, { recursive: true });
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
  const planBySlug = new Map(plan.map((p) => [p.slug, p]));

  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
  const index = [];
  const existingSlugs = new Set();

  for (const f of files) {
    const fp = path.join(ARTICLES_DIR, f);
    const a = JSON.parse(fs.readFileSync(fp, "utf8"));
    const planItem = planBySlug.get(a.slug);
    const wc = computeArticleWordCount(a);
    const readMin = Math.max(4, Math.ceil(wc / 210));
    let changed = false;

    if (a.wordCount !== wc) {
      a.wordCount = wc;
      changed = true;
    }
    const readTime = `${readMin} min de lectura`;
    if (a.readTime !== readTime) {
      a.readTime = readTime;
      changed = true;
    }
    if (planItem) {
      if (a.seoStatus !== planItem.seoStatus) {
        a.seoStatus = planItem.seoStatus;
        changed = true;
      }
      if (a.releaseAt !== planItem.releaseAt) {
        a.releaseAt = planItem.releaseAt;
        a.publishedAt = planItem.releaseAt;
        a.updatedAt = planItem.releaseAt;
        changed = true;
      }
      if (a.requiresImage !== planItem.requiresImage) {
        a.requiresImage = planItem.requiresImage;
        a.image = planItem.requiresImage ? `/images/articles/${a.slug}.webp` : null;
        a.imageWidth = planItem.requiresImage ? 840 : null;
        a.imageHeight = planItem.requiresImage ? 560 : null;
        changed = true;
      }
      if (!Array.isArray(a.relatedSlugs) || a.relatedSlugs.length < 3) {
        a.relatedSlugs = planItem.relatedClusterSlugs;
        changed = true;
      }
    }

    if (changed) {
      fs.writeFileSync(fp, JSON.stringify(a, null, 2) + "\n", "utf8");
    }

    existingSlugs.add(a.slug);
    index.push({
      slug: a.slug,
      type: a.type,
      transactionalSubtype: a.transactionalSubtype ?? null,
      cluster: a.cluster,
      title: a.title,
      metaDescription: a.metaDescription,
      primaryKeyword: a.primaryKeyword,
      wordCount: wc,
      requiresImage: Boolean(a.requiresImage),
      image: a.requiresImage ? a.image || `/images/articles/${a.slug}.webp` : null,
      imageWidth: a.requiresImage ? a.imageWidth || 840 : null,
      imageHeight: a.requiresImage ? a.imageHeight || 560 : null,
      imageAlt: a.requiresImage ? a.imageAlt || a.title : null,
      readTime,
      seoStatus: a.seoStatus,
      releaseAt: a.releaseAt,
      publishedAt: a.publishedAt || a.releaseAt,
      updatedAt: a.updatedAt || a.releaseAt,
    });
  }

  fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");

  let completedCount = 0;
  for (const p of plan) {
    if (existingSlugs.has(p.slug)) {
      p.status = "completed";
      completedCount++;
    } else {
      p.status = "pending";
    }
  }
  const lines = ["[", ...plan.map((obj, i) => `  ${JSON.stringify(obj)}${i < plan.length - 1 ? "," : ""}`), "]"];
  fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");

  console.log(`Rebuilt data/article-index.json (${index.length} articles). Completed in plan: ${completedCount}/${plan.length}`);
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) main();
