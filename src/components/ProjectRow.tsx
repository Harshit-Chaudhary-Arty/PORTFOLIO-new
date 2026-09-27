"use client";

import { useState } from "react";
import { ImageLightbox } from "@/components/ImageLightbox";
import { ProjectImageMosaic } from "@/components/ProjectImageMosaic";
import {
  getProjectImages,
  getVisibleProjectImages,
  MAX_ROW_IMAGES,
} from "@/lib/project-row-layout";
import type { Project } from "@/lib/schemas/project";

type ProjectRowProps = {
  project: Project;
  priority?: boolean;
};

export function ProjectRow({ project, priority = false }: ProjectRowProps) {
  const allImages = getProjectImages(project);
  const { images, hiddenCount } = getVisibleProjectImages(project);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [rowWidth, setRowWidth] = useState(0);

  function openLightbox(index: number, isMoreTile: boolean) {
    const startIndex = isMoreTile ? MAX_ROW_IMAGES : index;
    setLightboxIndex(Math.min(startIndex, allImages.length - 1));
    setLightboxOpen(true);
  }

  return (
    <section className="w-full">
      <div
        className="mb-4 flex items-baseline justify-between gap-6"
        style={rowWidth > 0 ? { width: rowWidth } : undefined}
      >
        <p className="min-w-0 truncate text-sm text-foreground">{project.client}</p>
        <p className="min-w-0 truncate text-right text-xs text-subtle">
          {project.title} · {project.year}
        </p>
      </div>

      {images.length === 0 ? (
        <div className="flex h-[200px] w-full items-center justify-center rounded-xl border border-dashed border-border md:h-[260px]">
          <span className="text-xs text-subtle">No images yet</span>
        </div>
      ) : (
        <>
          <ProjectImageMosaic
            images={images}
            hiddenCount={hiddenCount}
            title={project.title}
            priority={priority}
            onImageClick={openLightbox}
            onRowWidth={setRowWidth}
          />

          <ImageLightbox
            images={allImages}
            initialIndex={lightboxIndex}
            open={lightboxOpen}
            onClose={() => setLightboxOpen(false)}
            title={project.title}
          />
        </>
      )}
    </section>
  );
}
