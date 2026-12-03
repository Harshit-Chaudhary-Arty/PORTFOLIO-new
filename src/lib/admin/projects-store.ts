import fs from "fs";
import path from "path";
import { projectSchema, type Project } from "@/lib/schemas/project";
import { slugify } from "@/lib/admin/dev-only";
import { convertToWebp, toWebpName } from "@/lib/admin/image-convert";

const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");
const MEDIA_DIR = path.join(process.cwd(), "public", "media");

function projectPath(slug: string): string {
  return path.join(PROJECTS_DIR, `${slug}.json`);
}

function readProjectFile(filePath: string): Project | null {
  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = projectSchema.safeParse(JSON.parse(raw));
  return parsed.success ? parsed.data : null;
}

export function listProjectsFromDisk(): Project[] {
  if (!fs.existsSync(PROJECTS_DIR)) {
    fs.mkdirSync(PROJECTS_DIR, { recursive: true });
    return [];
  }

  return fs
    .readdirSync(PROJECTS_DIR)
    .filter((file) => file.endsWith(".json"))
    .flatMap((file) => {
      const project = readProjectFile(path.join(PROJECTS_DIR, file));
      return project ? [project] : [];
    })
    .sort((a, b) => a.order - b.order);
}

export function getProjectFromDisk(slug: string): Project | null {
  const filePath = projectPath(slug);
  if (!fs.existsSync(filePath)) return null;
  return readProjectFile(filePath);
}

export function writeProjectToDisk(project: Project): void {
  fs.mkdirSync(PROJECTS_DIR, { recursive: true });
  const validated = projectSchema.parse(project);
  fs.writeFileSync(
    projectPath(validated.slug),
    `${JSON.stringify(validated, null, 2)}\n`,
    "utf-8",
  );
}

export function deleteProjectFromDisk(slug: string): void {
  const filePath = projectPath(slug);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  deleteProjectMediaDir(slug);
}

export function createUniqueSlug(title: string): string {
  const base = slugify(title) || "project";
  const existing = listProjectsFromDisk().map((p) => p.slug);
  if (!existing.includes(base)) return base;

  let counter = 2;
  while (existing.includes(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function getNextProjectOrder(category?: string): number {
  const projects = listProjectsFromDisk().filter(
    (project) => !category || project.category === category,
  );
  if (projects.length === 0) return 1;
  return Math.max(...projects.map((p) => p.order)) + 1;
}

/** Set display order within a category from an ordered slug list (1-based). */
export function reorderProjectsInCategory(
  category: string,
  slugs: string[],
): Project[] {
  const updated: Project[] = [];

  slugs.forEach((slug, index) => {
    const project = getProjectFromDisk(slug);
    if (!project) {
      throw new Error(`Project not found: ${slug}`);
    }
    if (project.category !== category) {
      throw new Error(`Project ${slug} is not in category ${category}`);
    }
    const next = { ...project, order: index + 1 };
    writeProjectToDisk(next);
    updated.push(next);
  });

  return updated;
}

export function ensureMediaDir(slug: string): string {
  const dir = path.join(MEDIA_DIR, slug);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export async function saveUploadedImage(
  slug: string,
  fileName: string,
  buffer: Buffer,
): Promise<string> {
  const dir = ensureMediaDir(slug);
  const safeName = toWebpName(fileName).replace(/[^a-zA-Z0-9._-]/g, "-");
  const filePath = path.join(dir, safeName);
  fs.writeFileSync(filePath, await convertToWebp(buffer));
  return `/media/${slug}/${safeName}`;
}

export function deleteImageFile(publicPath: string): void {
  if (!publicPath.startsWith("/media/") || publicPath.includes("..")) return;
  const filePath = path.join(process.cwd(), "public", publicPath);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    const parentDir = path.dirname(filePath);
    if (fs.existsSync(parentDir) && fs.readdirSync(parentDir).length === 0) {
      fs.rmdirSync(parentDir);
    }
  }
}

export function deleteProjectMediaDir(slug: string): void {
  const dir = path.join(MEDIA_DIR, slug);
  if (!fs.existsSync(dir)) return;
  fs.rmSync(dir, { recursive: true, force: true });
}

export function isSafeProjectMediaPath(slug: string, publicPath: string): boolean {
  if (!publicPath.startsWith(`/media/${slug}/`)) return false;
  if (publicPath.includes("..")) return false;
  return true;
}

export function removeImageFromProject(slug: string, publicPath: string): Project {
  const project = getProjectFromDisk(slug);
  if (!project) {
    throw new Error("Project not found");
  }
  if (!isSafeProjectMediaPath(slug, publicPath)) {
    throw new Error("Invalid image path");
  }

  const gallery = project.gallery.filter((p) => p !== publicPath);
  let cover = project.cover;

  if (cover === publicPath) {
    cover = gallery[0] ?? "/media/placeholder.svg";
  }

  const updated = { ...project, cover, gallery };
  writeProjectToDisk(updated);
  deleteImageFile(publicPath);
  syncProjectMedia(slug, updated);

  return updated;
}

export function syncProjectMedia(slug: string, project: Project): void {
  const dir = path.join(MEDIA_DIR, slug);
  if (!fs.existsSync(dir)) return;

  const referenced = new Set(
    [project.cover, ...project.gallery].filter(
      (p) => p && isSafeProjectMediaPath(slug, p),
    ),
  );

  for (const file of fs.readdirSync(dir)) {
    const publicPath = `/media/${slug}/${file}`;
    if (!referenced.has(publicPath)) {
      fs.unlinkSync(path.join(dir, file));
    }
  }

  if (fs.existsSync(dir) && fs.readdirSync(dir).length === 0) {
    fs.rmdirSync(dir);
  }
}

export function listVisualsFromDisk(): Project[] {
  return listProjectsFromDisk().filter((project) => project.category === "visuals");
}

/** Create a visuals tile: one image + caption in a single write. */
export async function createVisualProject(input: {
  caption: string;
  year: number;
  fileName: string;
  buffer: Buffer;
}): Promise<Project> {
  const caption = input.caption.trim() || "Untitled visual";
  const slug = createUniqueSlug(caption);
  const cover = await saveUploadedImage(slug, input.fileName, input.buffer);

  const project = projectSchema.parse({
    slug,
    title: caption,
    type: "graphic-design",
    category: "visuals",
    year: input.year,
    client: caption,
    description: "",
    tags: ["visuals"],
    cover,
    gallery: [],
    featured: true,
    order: getNextProjectOrder("visuals"),
  });

  writeProjectToDisk(project);
  return project;
}

export function updateVisualMeta(
  slug: string,
  input: { caption?: string; year?: number },
): Project {
  const existing = getProjectFromDisk(slug);
  if (!existing || existing.category !== "visuals") {
    throw new Error("Visual not found");
  }

  const caption = input.caption?.trim() || existing.title;
  const project = projectSchema.parse({
    ...existing,
    title: caption,
    client: caption,
    year: input.year ?? existing.year,
    gallery: [],
  });

  writeProjectToDisk(project);
  return project;
}
