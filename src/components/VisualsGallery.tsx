"use client";

import Image from "next/image";
import { useCaptionTone } from "@/hooks/useCaptionTone";
import { projectsToVisualTiles } from "@/lib/visuals-tiles";
import type { Project } from "@/lib/schemas/project";

type VisualsGalleryProps = {
  projects: Project[];
};

function VisualTileCard({
  src,
  caption,
  year,
  priority,
}: {
  src: string;
  caption: string;
  year: number;
  priority?: boolean;
}) {
  const tone = useCaptionTone(src);
  const textClass = tone === "light" ? "text-white" : "text-neutral-900";
  const shadowClass =
    tone === "light"
      ? "drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)]"
      : "drop-shadow-[0_1px_6px_rgba(255,255,255,0.35)]";

  return (
    <article className="group mb-2.5 break-inside-avoid overflow-hidden rounded-xl md:mb-3">
      <div className="relative">
        <Image
          src={src}
          alt={caption}
          width={800}
          height={1000}
          className="h-auto w-full object-cover transition-transform duration-500 ease-[var(--ease-default)] group-hover:scale-[1.02]"
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
          priority={priority}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5 md:p-4">
          <p
            className={`min-w-0 text-[11px] font-medium leading-snug tracking-wide md:text-xs ${textClass} ${shadowClass}`}
          >
            {caption}
          </p>
          <p
            className={`shrink-0 text-[10px] tabular-nums md:text-[11px] ${textClass} ${shadowClass} opacity-80`}
          >
            {year}
          </p>
        </div>
      </div>
    </article>
  );
}

export function VisualsGallery({ projects }: VisualsGalleryProps) {
  const tiles = projectsToVisualTiles(projects);

  if (tiles.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-subtle">No visuals yet.</p>
      </div>
    );
  }

  return (
    <div
      className="w-full columns-2 gap-2.5 md:columns-3 md:gap-3 lg:columns-4 xl:columns-5"
      data-visuals-gallery
    >
      {tiles.map((tile, index) => (
        <VisualTileCard
          key={tile.id}
          src={tile.src}
          caption={tile.caption}
          year={tile.year}
          priority={index < 4}
        />
      ))}
    </div>
  );
}
