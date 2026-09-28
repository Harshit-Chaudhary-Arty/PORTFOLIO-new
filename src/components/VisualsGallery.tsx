"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { projectsToVisualTiles } from "@/lib/visuals-tiles";
import type { Project } from "@/lib/schemas/project";

const ROW_COUNT_OPTIONS = [3, 4, 5] as const;
const DEFAULT_ROW_COUNT = 4;
const MIN_ROW_COUNT = 3;
const MAX_ROW_COUNT = 5;
const ROW_COUNT_STORAGE_KEY = "visuals-column-count-v2";
const EAGER_COUNT = 4;

type VisualsGalleryProps = {
  projects: Project[];
};

function clampRowCount(value: number) {
  return Math.min(MAX_ROW_COUNT, Math.max(MIN_ROW_COUNT, value));
}

function ColumnBars({ count }: { count: 3 | 4 | 5 }) {
  return (
    <span
      aria-hidden
      className="inline-flex h-3.5 items-stretch gap-[3px]"
    >
      <span className="w-[2px] rounded-[1px] bg-current" />
      <span className="w-[2px] rounded-[1px] bg-current" />
      <span className="w-[2px] rounded-[1px] bg-current" />
      {count >= 4 && <span className="w-[2px] rounded-[1px] bg-current" />}
      {count >= 5 && <span className="w-[2px] rounded-[1px] bg-current" />}
    </span>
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
      aria-label="Gallery columns"
      className="flex items-center gap-3"
    >
      {ROW_COUNT_OPTIONS.map((count) => {
        const isActive = value === count;

        return (
          <button
            key={count}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={`${count} columns`}
            onClick={() => onChange(count)}
            className={`p-0.5 transition-colors duration-[var(--duration-default)] ${
              isActive ? "text-foreground" : "text-subtle hover:text-muted"
            }`}
          >
            <ColumnBars count={count} />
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
  index,
}: {
  src: string;
  caption: string;
  year: number;
  priority?: boolean;
  sizes: string;
  index: number;
}) {
  const delayMs = Math.min(index, 12) * 70;

  return (
    <article
      className="relative z-0 mb-2.5 break-inside-avoid hover:z-10 motion-safe:animate-[visuals-fade-up_0.55s_ease-out_both] md:mb-3"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="tile-grow overflow-hidden rounded-xl">
        <div className="relative">
          <Image
            src={src}
            alt={caption}
            width={640}
            height={800}
            quality={70}
            className="h-auto w-full object-cover"
            sizes={sizes}
            priority={priority}
            loading={priority ? "eager" : "lazy"}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent pt-16">
            <div className="flex items-end justify-between gap-3 p-3.5 md:p-4">
              <p className="min-w-0 text-[11px] font-medium leading-snug tracking-wide text-white md:text-xs">
                {caption}
              </p>
              <p className="shrink-0 text-[10px] tabular-nums text-white/80 md:text-[11px]">
                {year}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function VisualsGallery({ projects }: VisualsGalleryProps) {
  const tiles = projectsToVisualTiles(projects);
  const [rowCount, setRowCount] = useState(DEFAULT_ROW_COUNT);
  const [isNarrow, setIsNarrow] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(ROW_COUNT_STORAGE_KEY);
    if (raw !== null) {
      const stored = Number(raw);
      if (Number.isFinite(stored)) {
        setRowCount(clampRowCount(Math.round(stored)));
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(ROW_COUNT_STORAGE_KEY, String(rowCount));
  }, [rowCount]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const sync = () => setIsNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (tiles.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-subtle">No visuals yet.</p>
      </div>
    );
  }

  const columns = isNarrow ? Math.min(2, rowCount) : rowCount;
  const sizes =
    columns <= 2
      ? "(max-width: 768px) 50vw, 40vw"
      : `(max-width: 768px) 50vw, ${Math.round(100 / columns)}vw`;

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
        style={{ columnCount: columns }}
        data-visuals-gallery
      >
        {tiles.map((tile, index) => (
          <VisualTileCard
            key={tile.id}
            src={tile.src}
            caption={tile.caption}
            year={tile.year}
            priority={index < EAGER_COUNT}
            sizes={sizes}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
