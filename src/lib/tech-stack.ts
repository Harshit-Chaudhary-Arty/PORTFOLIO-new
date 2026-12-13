import fs from "fs";
import path from "path";
import { slugify } from "@/lib/admin/dev-only";
import { convertToWebp, toWebpName } from "@/lib/admin/image-convert";
import {
  techStackItemSchema,
  type TechStackItem,
} from "@/lib/schemas/tech-stack";

const CONTENT_DIR = path.join(process.cwd(), "content", "tech-stack");
const MEDIA_ROOT = path.join(process.cwd(), "public", "media", "tech-stack");
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;

function ensureDirs() {
  fs.mkdirSync(CONTENT_DIR, { recursive: true });
  fs.mkdirSync(MEDIA_ROOT, { recursive: true });
}

function itemPath(slug: string) {
  return path.join(CONTENT_DIR, `${slug}.json`);
}

function mediaDir(slug: string) {
  return path.join(MEDIA_ROOT, slug);
}

function readItemFile(filePath: string): TechStackItem | null {
  try {
    const parsed = techStackItemSchema.safeParse(
      JSON.parse(fs.readFileSync(filePath, "utf8")),
    );
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function listTechStackItems(): TechStackItem[] {
  ensureDirs();
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith(".json"))
    .flatMap((file) => {
      const item = readItemFile(path.join(CONTENT_DIR, file));
      return item ? [item] : [];
    })
    .sort((a, b) => a.order - b.order);
}

export function getTechStackItem(slug: string): TechStackItem | null {
  const filePath = itemPath(slug);
  if (!fs.existsSync(filePath)) return null;
  return readItemFile(filePath);
}

export function writeTechStackItem(item: TechStackItem): TechStackItem {
  ensureDirs();
  const validated = techStackItemSchema.parse(item);
  fs.writeFileSync(
    itemPath(validated.slug),
    `${JSON.stringify(validated, null, 2)}\n`,
    "utf8",
  );
  return validated;
}

function createUniqueSlug(title: string): string {
  const base = slugify(title) || "tech-item";
  const existing = new Set(listTechStackItems().map((item) => item.slug));
  if (!existing.has(base)) return base;
  let n = 2;
  while (existing.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export function createTechStackItem(input: {
  title: string;
  subtitle?: string;
}): TechStackItem {
  const items = listTechStackItems();
  const order =
    items.length === 0 ? 1 : Math.max(...items.map((item) => item.order)) + 1;

  const item: TechStackItem = {
    slug: createUniqueSlug(input.title),
    title: input.title.trim(),
    subtitle: (input.subtitle ?? "").trim(),
    image: "",
    order,
  };

  fs.mkdirSync(mediaDir(item.slug), { recursive: true });
  return writeTechStackItem(item);
}

export function updateTechStackItem(
  slug: string,
  patch: Partial<Pick<TechStackItem, "title" | "subtitle" | "image">>,
): TechStackItem {
  const current = getTechStackItem(slug);
  if (!current) throw new Error("Tech stack item not found");
  return writeTechStackItem({
    ...current,
    ...patch,
    title: patch.title?.trim() || current.title,
    subtitle:
      patch.subtitle !== undefined ? patch.subtitle.trim() : current.subtitle,
  });
}

export function reorderTechStackItems(slugs: string[]): TechStackItem[] {
  const updated: TechStackItem[] = [];
  slugs.forEach((slug, index) => {
    const item = getTechStackItem(slug);
    if (!item) throw new Error(`Tech stack item not found: ${slug}`);
    updated.push(writeTechStackItem({ ...item, order: index + 1 }));
  });
  return updated.sort((a, b) => a.order - b.order);
}

function safeImageName(fileName: string) {
  const base = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, "-");
  if (!IMAGE_EXT.test(base)) {
    throw new Error("Use a jpg, png, webp, gif, or avif image.");
  }
  return base;
}

function uniqueImageName(slug: string, fileName: string) {
  const safe = toWebpName(safeImageName(fileName));
  const dir = mediaDir(slug);
  fs.mkdirSync(dir, { recursive: true });
  const ext = path.extname(safe);
  const stem = safe.slice(0, -ext.length);
  let candidate = safe;
  let n = 2;
  while (fs.existsSync(path.join(dir, candidate))) {
    candidate = `${stem}-${n}${ext}`;
    n += 1;
  }
  return candidate;
}

export async function setTechStackImage(
  slug: string,
  file: { name: string; buffer: Buffer },
): Promise<TechStackItem> {
  const item = getTechStackItem(slug);
  if (!item) throw new Error("Tech stack item not found");

  const dir = mediaDir(slug);
  fs.mkdirSync(dir, { recursive: true });

  // Replace previous image file if it lives in this item's media folder.
  if (item.image.startsWith(`/media/tech-stack/${slug}/`)) {
    const previous = path.join(dir, path.basename(item.image));
    if (fs.existsSync(previous)) fs.unlinkSync(previous);
  }

  const name = uniqueImageName(slug, file.name);
  fs.writeFileSync(path.join(dir, name), await convertToWebp(file.buffer));

  return writeTechStackItem({
    ...item,
    image: `/media/tech-stack/${slug}/${name}`,
  });
}

export function deleteTechStackItem(slug: string): void {
  const filePath = itemPath(slug);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  const dir = mediaDir(slug);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
