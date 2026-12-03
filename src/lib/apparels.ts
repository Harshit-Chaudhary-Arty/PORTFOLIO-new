import fs from "fs";
import path from "path";
import type { ApparelImage } from "@/lib/apparel-image";
import { convertToWebp, toWebpName } from "@/lib/admin/image-convert";

const MEDIA_DIR = path.join(process.cwd(), "public", "media", "apparels");
const ORDER_PATH = path.join(process.cwd(), "content", "apparels-order.json");
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;

function ensureStore() {
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  if (!fs.existsSync(ORDER_PATH)) {
    fs.writeFileSync(ORDER_PATH, "[]\n");
  }
}

function readOrder(): string[] {
  ensureStore();
  try {
    const parsed = JSON.parse(fs.readFileSync(ORDER_PATH, "utf8")) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function writeOrder(files: string[]) {
  ensureStore();
  fs.writeFileSync(ORDER_PATH, `${JSON.stringify(files, null, 2)}\n`);
}

function filesOnDisk(): string[] {
  ensureStore();
  return fs
    .readdirSync(MEDIA_DIR)
    .filter((file) => IMAGE_EXT.test(file) && !file.startsWith("."));
}

export function listApparelImages(): ApparelImage[] {
  const files = new Set(filesOnDisk());
  const ordered = readOrder().filter((file) => files.has(file));
  const known = new Set(ordered);
  const extras = [...files].filter((file) => !known.has(file)).sort();
  const all = [...ordered, ...extras];

  if (extras.length > 0) writeOrder(all);

  return all.map((file) => ({
    file,
    src: `/media/apparels/${file}`,
  }));
}

function safeFileName(fileName: string) {
  const base = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, "-");
  if (!IMAGE_EXT.test(base)) {
    throw new Error("Use a jpg, png, webp, gif, or avif image.");
  }
  return base;
}

function uniqueFileName(fileName: string) {
  const safe = toWebpName(safeFileName(fileName));
  const ext = path.extname(safe);
  const stem = safe.slice(0, -ext.length);
  let candidate = safe;
  let n = 2;
  while (fs.existsSync(path.join(MEDIA_DIR, candidate))) {
    candidate = `${stem}-${n}${ext}`;
    n += 1;
  }
  return candidate;
}

export async function addApparelImage(
  fileName: string,
  buffer: Buffer,
): Promise<ApparelImage> {
  ensureStore();
  const file = uniqueFileName(fileName);
  fs.writeFileSync(path.join(MEDIA_DIR, file), await convertToWebp(buffer));
  writeOrder([...readOrder().filter((item) => item !== file), file]);
  return { file, src: `/media/apparels/${file}` };
}

export function reorderApparelImages(files: string[]): ApparelImage[] {
  const onDisk = new Set(filesOnDisk());
  const next = files.filter((file) => onDisk.has(file) && !file.includes(".."));
  for (const file of onDisk) {
    if (!next.includes(file)) next.push(file);
  }
  writeOrder(next);
  return next.map((file) => ({ file, src: `/media/apparels/${file}` }));
}

export function deleteApparelImage(file: string): void {
  const safe = path.basename(file);
  if (safe !== file || safe.includes("..") || !IMAGE_EXT.test(safe)) {
    throw new Error("Invalid image");
  }
  const filePath = path.join(MEDIA_DIR, safe);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  writeOrder(readOrder().filter((item) => item !== safe));
}
