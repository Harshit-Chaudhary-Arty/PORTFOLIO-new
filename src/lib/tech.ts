import fs from "fs";
import path from "path";
import { slugify } from "@/lib/admin/dev-only";
import { convertToWebp, toWebpName } from "@/lib/admin/image-convert";
import { techItemSchema, type TechItem } from "@/lib/schemas/tech-item";
import { type TechTabId } from "@/lib/sections";

const TECH_DIR = path.join(process.cwd(), "content", "tech");
const MEDIA_ROOT = path.join(process.cwd(), "public", "media", "tech");
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;

function ensureDirs() {
  fs.mkdirSync(TECH_DIR, { recursive: true });
  fs.mkdirSync(MEDIA_ROOT, { recursive: true });
}

function itemPath(slug: string) {
  return path.join(TECH_DIR, `${slug}.json`);
}

function mediaDir(slug: string) {
  return path.join(MEDIA_ROOT, slug);
}

function readItemFile(filePath: string): TechItem | null {
  try {
    const parsed = techItemSchema.safeParse(
      JSON.parse(fs.readFileSync(filePath, "utf8")),
    );
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function listTechItems(): TechItem[] {
  if (!fs.existsSync(TECH_DIR)) return [];
  return fs
    .readdirSync(TECH_DIR)
    .filter((file) => file.endsWith(".json"))
    .flatMap((file) => {
      const item = readItemFile(path.join(TECH_DIR, file));
      return item ? [item] : [];
    })
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export function techItemsForTab(tab: TechTabId): TechItem[] {
  return listTechItems()
    .filter((item) => item.tab === tab)
    .sort((a, b) => a.order - b.order);
}

export function getTechItem(slug: string): TechItem | null {
  const filePath = itemPath(slug);
  if (!fs.existsSync(filePath)) return null;
  return readItemFile(filePath);
}

export function writeTechItem(item: TechItem): TechItem {
  ensureDirs();
  const validated = techItemSchema.parse(item);
  fs.writeFileSync(
    itemPath(validated.slug),
    `${JSON.stringify(validated, null, 2)}\n`,
    "utf8",
  );
  return validated;
}

function nextOrder(tab: TechTabId): number {
  const inTab = techItemsForTab(tab);
  if (inTab.length === 0) return 1;
  return Math.max(...inTab.map((item) => item.order)) + 1;
}

function createUniqueSlug(title: string): string {
  const base = slugify(title) || "tech";
  const existing = new Set(listTechItems().map((item) => item.slug));
  if (!existing.has(base)) return base;
  let n = 2;
  while (existing.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export function createTechItem(input: {
  title: string;
  description?: string;
  tab: TechTabId;
}): TechItem {
  const item: TechItem = {
    slug: createUniqueSlug(input.title),
    title: input.title.trim(),
    description: input.description?.trim() ?? "",
    image: "",
    tab: input.tab,
    order: nextOrder(input.tab),
  };

  fs.mkdirSync(mediaDir(item.slug), { recursive: true });
  return writeTechItem(item);
}

export function updateTechItem(
  slug: string,
  patch: Partial<Pick<TechItem, "title" | "description" | "tab" | "image">>,
): TechItem {
  const current = getTechItem(slug);
  if (!current) throw new Error("Item not found");

  const tab = patch.tab ?? current.tab;
  const moved = tab !== current.tab;

  return writeTechItem({
    ...current,
    ...patch,
    title: patch.title?.trim() || current.title,
    description: patch.description?.trim() ?? current.description,
    tab,
    order: moved ? nextOrder(tab) : current.order,
  });
}

export function reorderTechItems(tab: TechTabId, slugs: string[]): TechItem[] {
  const updated: TechItem[] = [];
  slugs.forEach((slug, index) => {
    const item = getTechItem(slug);
    if (!item) throw new Error(`Item not found: ${slug}`);
    if (item.tab !== tab) throw new Error(`Item is not in ${tab}: ${slug}`);
    updated.push(writeTechItem({ ...item, order: index + 1 }));
  });
  return listTechItems();
}

function safeImageName(fileName: string) {
  const base = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, "-");
  if (!IMAGE_EXT.test(base)) {
    throw new Error("Use a jpg, png, webp, gif, or avif image.");
  }
  return base;
}

function imageFilePath(slug: string, imageSrc: string): string | null {
  const prefix = `/media/tech/${slug}/`;
  if (!imageSrc.startsWith(prefix) || imageSrc.includes("..")) return null;
  return path.join(mediaDir(slug), path.basename(imageSrc));
}

function removeImageFile(slug: string, imageSrc: string) {
  if (!imageSrc) return;
  const filePath = imageFilePath(slug, imageSrc);
  if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

export async function setTechItemImage(
  slug: string,
  file: { name: string; buffer: Buffer },
): Promise<TechItem> {
  const item = getTechItem(slug);
  if (!item) throw new Error("Item not found");

  const safe = toWebpName(safeImageName(file.name));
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

  fs.writeFileSync(
    path.join(dir, candidate),
    await convertToWebp(file.buffer),
  );

  removeImageFile(slug, item.image);

  return writeTechItem({
    ...item,
    image: `/media/tech/${slug}/${candidate}`,
  });
}

export function clearTechItemImage(slug: string): TechItem {
  const item = getTechItem(slug);
  if (!item) throw new Error("Item not found");
  removeImageFile(slug, item.image);
  return writeTechItem({ ...item, image: "" });
}

export function deleteTechItem(slug: string): void {
  const filePath = itemPath(slug);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  const dir = mediaDir(slug);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
