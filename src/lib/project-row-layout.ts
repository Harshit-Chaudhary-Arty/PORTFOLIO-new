import type { Project } from "@/lib/schemas/project";

/** Max images shown per project row before +N overlay */
export const MAX_ROW_IMAGES = 6;

export function getProjectImages(project: Project): string[] {
  const images = [project.cover, ...project.gallery].filter(
    (src) => src && src !== "/media/placeholder.svg",
  );
  return [...new Set(images)];
}

export function getVisibleProjectImages(project: Project): {
  images: string[];
  hiddenCount: number;
} {
  const all = getProjectImages(project);
  const images = all.slice(0, MAX_ROW_IMAGES);
  const hiddenCount = Math.max(0, all.length - MAX_ROW_IMAGES);

  return { images, hiddenCount };
}
