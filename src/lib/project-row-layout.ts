import type { Project } from "@/lib/schemas/project";

export function getProjectImages(project: Project): string[] {
  const images = [project.cover, ...project.gallery].filter(
    (src) => src && src !== "/media/placeholder.svg",
  );
  return [...new Set(images)];
}
