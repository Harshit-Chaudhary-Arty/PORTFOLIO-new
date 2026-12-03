// Build-time step for the static (GitHub Pages) site.
// GitHub Pages has no image optimizer, so we pre-generate smaller copies of
// every WebP under public/media into public/_thumbs/media/<name>.<width>.webp.
// src/lib/image-loader.ts then serves the right size for each tile.
// Output is git-ignored; run automatically by `npm run build:pages` / the workflow.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

// Keep in sync with BUCKETS in src/lib/image-loader.ts
const WIDTHS = [320, 640, 1024, 1600];
const QUALITY = 78;

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "public", "media");
const OUT_DIR = path.join(ROOT, "public", "_thumbs", "media");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

const files = walk(SRC_DIR).filter((f) => f.toLowerCase().endsWith(".webp"));
let made = 0;
let reused = 0;
let bytes = 0;

for (const file of files) {
  const rel = path.relative(SRC_DIR, file);
  const base = rel.slice(0, -".webp".length);
  const srcStat = fs.statSync(file);
  const meta = await sharp(file).metadata();

  for (const w of WIDTHS) {
    const out = path.join(OUT_DIR, `${base}.${w}.webp`);
    fs.mkdirSync(path.dirname(out), { recursive: true });

    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= srcStat.mtimeMs) {
      reused += 1;
      continue;
    }

    if ((meta.width ?? 0) <= w) {
      // Source already small enough: just reuse it so every bucket exists.
      fs.copyFileSync(file, out);
    } else {
      await sharp(file)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toFile(out);
    }
    bytes += fs.statSync(out).size;
    made += 1;
  }
}

console.log(
  `thumbs: ${files.length} images, ${made} created (${(bytes / 1048576).toFixed(1)} MB), ${reused} up to date`,
);
