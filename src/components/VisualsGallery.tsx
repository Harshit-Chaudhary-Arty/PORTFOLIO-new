"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useCaptionTone } from "@/hooks/useCaptionTone";
import { ScrollTrigger } from "@/lib/gsap-setup";
import { projectsToVisualTiles } from "@/lib/visuals-tiles";
import type { Project } from "@/lib/schemas/project";

const ROW_COUNT_OPTIONS = [3, 4, 5] as const;
const DEFAULT_ROW_COUNT = 4;
const MIN_ROW_COUNT = 3;
const MAX_ROW_COUNT = 5;
const ROW_COUNT_STORAGE_KEY = "visuals-row-count";

type VisualsGalleryProps = {
  projects: Project[];
};

function clampRowCount(value: number) {
  return Math.min(MAX_ROW_COUNT, Math.max(MIN_ROW_COUNT, value));
}

function RowCountIcon({ count }: { count: number }) {
  const width = count * 3 + 1;

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} 10`}
      className="h-3.5 w-auto"
      fill="currentColor"
    >
      {Array.from({ length: count }, (_, index) => (
        <rect
          key={index}
          x={index * 3}
          y="0"
          width="1.5"
          height="10"
          rx="0.6"
        />
      ))}
    </svg>
  );
}

function RowCountControl({
  value,
  onChange,
}: {
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Gallery rows"
      className="flex items-center gap-2.5"
    >
      {ROW_COUNT_OPTIONS.map((count) => {
        const isActive = value === count;

        return (
          <button
            key={count}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={`${count} rows`}
            onClick={() => onChange(count)}
            className={`transition-colors duration-[var(--duration-default)] ${
              isActive
                ? "text-foreground"
                : "text-subtle hover:text-muted"
            }`}
          >
            <RowCountIcon count={count} />
          </button>
        );
      })}
    </div>
  );
}

function VisualTileCard({
  src,
  caption,
  year,
  priority,
  sizes,
}: {
  src: string;
  caption: string;
  year: number;
  priority?: boolean;
  sizes: string;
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
          sizes={sizes}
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
  const [rowCount, setRowCount] = useState(DEFAULT_ROW_COUNT);
  const [rowCountReady, setRowCountReady] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(ROW_COUNT_STORAGE_KEY);
    if (raw !== null) {
      const stored = Number(raw);
      if (Number.isFinite(stored)) {
        setRowCount(clampRowCount(Math.round(stored)));
      }
    }
    setRowCountReady(true);
  }, []);

  useEffect(() => {
    if (!rowCountReady) return;
    window.localStorage.setItem(ROW_COUNT_STORAGE_KEY, String(rowCount));
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [rowCount, rowCountReady]);

  if (tiles.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-subtle">No visuals yet.</p>
      </div>
    );
  }

  const columnWidth = `${Math.round(100 / rowCount)}vw`;

  return (
    <div className="w-full">
      <div className="mb-4 flex min-h-5 items-baseline justify-end">
        <RowCountControl
          value={rowCount}
          onChange={(next) => setRowCount(clampRowCount(next))}
        />
      </div>
      <div
        className="w-full gap-2.5 md:gap-3"
        style={{ columnCount: rowCount }}
        data-visuals-gallery
      >
        {tiles.map((tile, index) => (
          <VisualTileCard
            key={tile.id}
            src={tile.src}
            caption={tile.caption}
            year={tile.year}
            priority={index < rowCount}
            sizes={columnWidth}
          />
        ))}
      </div>
    </div>
  );
}
