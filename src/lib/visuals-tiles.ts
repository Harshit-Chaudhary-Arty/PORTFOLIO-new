import { getOrderedImages } from "@/lib/admin/image-order";
import type { Project } from "@/lib/schemas/project";

export type VisualTile = {
  id: string;
  src: string;
  caption: string;
  year: number;
  slug: string;
};

/** One gallery tile per visuals project (cover + title caption). */
export function projectsToVisualTiles(projects: Project[]): VisualTile[] {
  return projects
    .slice()
    .sort((a, b) => a.order - b.order)
    .flatMap((project) => {
      const images = getOrderedImages(project.cover, project.gallery).filter(
        (src) => src && !src.includes("placeholder"),
      );
      const primary = images[0];
      if (!primary) return [];

      return [
        {
          id: project.slug,
          src: primary,
          caption: project.title,
          year: project.year,
          slug: project.slug,
        },
      ];
    });
}
