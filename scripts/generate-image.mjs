#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for QueBrocaUso.com
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `quebrocauso-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs distinct visual specs in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/quebrocauso-images";
const TOKEN = process.env.QBU_IMG_TOKEN || "qbu-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level editorial workshop bench framing",
  "50mm shallow depth-of-field close-up highlighting milled steel flutes and carbide tips",
  "three-quarter wide renovation scene capturing authentic craft depth",
  "45-degree diagonal workbench product layout with crisp foreground sharpness",
  "85mm tight macro detail angle emphasizing precision tungsten brazed tip geometry",
  "slightly elevated overhead editorial flat-lay on clean birch woodworking surface",
  "horizontal trade-magazine lifestyle framing beside a tidy masonry renovation wall",
  "low-angle clean architectural shot inside a bright home remodeling bathroom",
  "side-profile natural-light studio angle highlighting ergonomic cordless tool grip and chuck",
  "wide natural-light craftsman workshop perspective with organized tool rack in soft bokeh",
];

const LIGHTINGS = [
  "soft diffused morning workshop window light with crisp natural shadows",
  "warm late-afternoon sunlight grazing raw oak and concrete surfaces",
  "crisp overcast European daylight rendering neutral realistic steels and yellows",
  "balanced architectural interior LED work-light paired with subtle daylight fill",
  "clean sunlit home renovation room lighting reflecting realistic matte tool polymers",
  "dramatic side-raking natural garage light highlighting metallic titanium sheen",
  "neutral studio-grade daylight illumination with gentle shadow falloff",
];

const SETTINGS = [
  "tidy European woodworking bench in solid beechwood with subtle sawdust detail",
  "modern Spanish bathroom remodeling space with matte porcelain tile and clean stone counter",
  "bright residential concrete wall renovation area with clean floor protection sheet",
  "organized metalworking steel workbench with brushed vise and measuring caliper",
  "contemporary sunlit home workshop table with birch plywood pegboard behind",
  "clean masonry installation jobsite on travertine floor with safety goggles nearby",
  "minimalist DIY home carpentry corner with natural oak boards and carpenter square",
  "well-lit electrical and drywall installation interior with plasterboard and spirit level",
  "modern ceramic workshop station with water sponge, tile sample, and clean slate surface",
  "industrial-clean contractor van tool shelf in soft natural morning light",
];

const PALETTES = [
  "warm sandstone oak, forged tungsten gray, brushed steel, subtle safety amber",
  "matte charcoal black, cobalt bronze gold, cool concrete gray, clean chalk white",
  "natural birch wood, anodized cobalt blue, raw masonry gray, crisp alabaster",
  "warm terracotta ceramic, satin steel silver, deep espresso walnut, soft cream",
  "slate granite, industrial amber-yellow accents, matte graphite, neutral linen",
  "pale porcelain gray, brushed titanium, warm cedar wood, matte obsidian",
  "smoked oak, steel blue-gray, copper metallic glint, clean plaster white",
  "natural concrete sand, matte crimson-black industrial tones, cool aluminum",
  "honey pine wood, carbon black, bright chrome steel, warm ivory",
  "graphite slate, muted bronze steel, pale limestone, crisp white highlights",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImagesOnDisk() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

function buildUniquePromptParts(item, index, usedPrompts) {
  const usedSignatures = new Set(usedPrompts.map((u) => u.signature));
  let chosen = null;

  for (let offset = 0; offset < 120; offset++) {
    const aIdx = (index + offset) % CAMERA_ANGLES.length;
    const lIdx = (index * 3 + offset + 1) % LIGHTINGS.length;
    const sIdx = (index * 5 + offset + 2) % SETTINGS.length;
    const pIdx = (index * 7 + offset + 3) % PALETTES.length;
    const signature = `${aIdx}-${lIdx}-${sIdx}-${pIdx}`;
    if (!usedSignatures.has(signature) || offset === 119) {
      chosen = {
        angle: CAMERA_ANGLES[aIdx],
        lighting: LIGHTINGS[lIdx],
        setting: SETTINGS[sIdx],
        palette: PALETTES[pIdx],
        signature,
      };
      break;
    }
  }

  const subject = item.uniqueVisualBrief || item.title;
  const action = "authentically staged for realistic power-tool and hardware review editorial photography";
  const prompt = `${subject}, ${action}, shot with ${chosen.angle}, ${chosen.lighting}, in a ${chosen.setting}, color palette featuring ${chosen.palette}`;
  return { ...chosen, subject, action, prompt };
}

async function compressUnder100KB(inputBuffer) {
  const attempts = [
    { width: 840, height: 560, quality: 78 },
    { width: 840, height: 560, quality: 68 },
    { width: 840, height: 560, quality: 58 },
    { width: 780, height: 520, quality: 55 },
    { width: 720, height: 480, quality: 50 },
    { width: 690, height: 460, quality: 45 },
  ];
  for (const cfg of attempts) {
    const out = await sharp(inputBuffer)
      .resize(cfg.width, cfg.height, { fit: "cover", position: "center" })
      .webp({ quality: cfg.quality, effort: 6 })
      .toBuffer();
    if (out.length < MAX_BYTES) {
      return { buffer: out, width: cfg.width, height: cfg.height, bytes: out.length };
    }
  }
  const last = await sharp(inputBuffer)
    .resize(640, 426, { fit: "cover", position: "center" })
    .webp({ quality: 42, effort: 6 })
    .toBuffer();
  return { buffer: last, width: 640, height: 426, bytes: last.length };
}

async function generateOne(item, idx, usedPrompts) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const stat = fs.statSync(outPath);
    if (stat.size > 0 && stat.size < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(stat.size / 1024).toFixed(1)} KB)`);
      return { skipped: true, bytes: stat.size };
    }
  }

  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`BLOCKED: ${item.slug} is not transactional + requiresImage:true`);
  }

  const onDisk = countExistingImagesOnDisk();
  if (onDisk >= MAX_TOTAL_IMAGES && !fs.existsSync(outPath)) {
    throw new Error(`HARD CEILING REACHED: ${onDisk}/${MAX_TOTAL_IMAGES} images already on disk.`);
  }

  const parts = buildUniquePromptParts(item, idx, usedPrompts);
  console.log(`[GEN ${onDisk + 1}/${MAX_TOTAL_IMAGES}] ${item.slug} ...`);

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-qbu-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt: parts.prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`Image API failed for ${item.slug}: ${res.status} ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const compressed = await compressUnder100KB(rawBuf);
  if (compressed.bytes >= MAX_BYTES) {
    throw new Error(`Image ${item.slug} still >= 100KB (${compressed.bytes} bytes)`);
  }

  fs.writeFileSync(outPath, compressed.buffer);
  const existingIdx = usedPrompts.findIndex((u) => u.slug === item.slug);
  const record = {
    slug: item.slug,
    model: "gpt-image-2.5-flare",
    quality: "low",
    output_format: "webp",
    bytes: compressed.bytes,
    width: compressed.width,
    height: compressed.height,
    subject: parts.subject,
    action: parts.action,
    setting: parts.setting,
    lighting: parts.lighting,
    palette: parts.palette,
    angle: parts.angle,
    signature: parts.signature,
    generatedAt: new Date().toISOString(),
  };
  if (existingIdx >= 0) usedPrompts[existingIdx] = record;
  else usedPrompts.push(record);
  saveUsedPrompts(usedPrompts);

  console.log(
    `[OK] ${item.slug}.webp -> ${(compressed.bytes / 1024).toFixed(1)} KB (${compressed.width}x${compressed.height})`
  );
  return record;
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const targetSlugs = process.argv.slice(2).filter((a) => !a.startsWith("--"));

  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`SEO plan has ${requiredItems.length} requiresImage items > ${MAX_TOTAL_IMAGES}`);
  }

  const queue =
    targetSlugs.length > 0
      ? requiredItems.filter((p) => targetSlugs.includes(p.slug))
      : requiredItems;

  const usedPrompts = loadUsedPrompts();
  for (let i = 0; i < queue.length; i++) {
    const planIndex = requiredItems.findIndex((r) => r.slug === queue[i].slug);
    await generateOne(queue[i], planIndex >= 0 ? planIndex : i, usedPrompts);
  }

  const finalCount = countExistingImagesOnDisk();
  console.log(`\nDone. Total WebP images on disk: ${finalCount}/${MAX_TOTAL_IMAGES}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
