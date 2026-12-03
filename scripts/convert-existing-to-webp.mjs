// One-time migration: convert every jpg/png under public/media to WebP,
// rewrite references in content/**/*.json, and delete the originals.
// Usage: node scripts/convert-existing-to-webp.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const MEDIA = path.join(process.cwd(), "public", "media");
const CONTENT = path.join(process.cwd(), "content");
const MAX_WIDTH = 2560;
const QUALITY = 82;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

const sources = walk(MEDIA).filter((f) => /\.(png|jpe?g)$/i.test(f));
const renames = []; // { from: "/media/..", to: "/media/.." }
let before = 0;
let after = 0;

for (const file of sources) {
  const dir = path.dirname(file);
  const stem = path.basename(file).replace(/\.[^.]+$/, "");
  let target = path.join(dir, `${stem}.webp`);
  let n = 2;
  while (fs.existsSync(target)) {
    target = path.join(dir, `${stem}-${n}.webp`);
    n += 1;
  }

  const buf = await sharp(file)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toBuffer();

  before += fs.statSync(file).size;
  after += buf.length;
  fs.writeFileSync(target, buf);

  const rel = (p) => "/" + path.relative(path.join(process.cwd(), "public"), p).split(path.sep).join("/");
  renames.push({ from: rel(file), to: rel(target) });
  console.log(`${rel(file)} -> ${path.basename(target)}`);
}

// Rewrite references in content JSON.
const jsonFiles = walk(CONTENT).filter((f) => f.endsWith(".json"));
let changedFiles = 0;
for (const jf of jsonFiles) {
  let text = fs.readFileSync(jf, "utf8");
  const orig = text;
  for (const { from, to } of renames) {
    text = text.split(from).join(to);
    // apparels-order.json stores bare file names
    if (from.startsWith("/media/apparels/")) {
      text = text.split(`"${path.basename(from)}"`).join(`"${path.basename(to)}"`);
    }
  }
  if (text !== orig) {
    fs.writeFileSync(jf, text);
    changedFiles += 1;
  }
}

for (const file of sources) fs.unlinkSync(file);

console.log(
  `\nConverted ${sources.length} images: ${(before / 1048576).toFixed(0)} MB -> ${(after / 1048576).toFixed(0)} MB. Updated ${changedFiles} JSON files.`,
);
