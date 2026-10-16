"use client";

import { useState } from "react";
import { ImageLightbox } from "@/components/ImageLightbox";
import { ProjectImageMosaic } from "@/components/ProjectImageMosaic";
import {
  getProjectImages,
} from "@/lib/project-row-layout";
import type { Project } from "@/lib/schemas/project";

type ProjectRowProps = {
  project: Project;
  priority?: boolean;
};

export function ProjectRow({ project, priority = false }: ProjectRowProps) {
  const allImages = getProjectImages(project);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [rowWidth, setRowWidth] = useState(0);

  function openLightbox(index: number) {
    setLightboxIndex(Math.min(Math.max(index, 0), Math.max(allImages.length - 1, 0)));
    setLightboxOpen(true);
  }

  return (
    <section className="w-full">
      <div
        className="mb-4 flex items-baseline justify-between gap-6"
        style={rowWidth > 0 ? { width: rowWidth } : undefined}
      >
        <p className="min-w-0 truncate text-xs text-muted">{project.client}</p>
        <p className="min-w-0 truncate text-right text-xs text-muted">
          {project.title} · {project.year}
        </p>
      </div>

      {allImages.length === 0 ? (
        <div className="flex h-[200px] w-full items-center justify-center rounded-[2px] border border-dashed border-border md:h-[260px]">
          <span className="text-xs text-subtle">No images yet</span>
        </div>
      ) : (
        <>
          <ProjectImageMosaic
            images={allImages}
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
