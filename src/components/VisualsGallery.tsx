"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { projectsToVisualTiles } from "@/lib/visuals-tiles";
import type { Project } from "@/lib/schemas/project";

const ROW_COUNT_OPTIONS = [4, 5, 6] as const;
const DEFAULT_ROW_COUNT = 5;
const MIN_ROW_COUNT = 4;
const MAX_ROW_COUNT = 6;
const ROW_COUNT_STORAGE_KEY = "visuals-column-count-v5";
const EAGER_COUNT = 5;

type VisualsGalleryProps = {
  projects: Project[];
};

function clampRowCount(value: number) {
  return Math.min(MAX_ROW_COUNT, Math.max(MIN_ROW_COUNT, value));
}

function ColumnBars({ count }: { count: 4 | 5 | 6 }) {
  return (
    <span
      aria-hidden
      className="inline-flex h-3.5 items-stretch gap-[3px]"
    >
      <span className="w-[2px] rounded-[1px] bg-current" />
      <span className="w-[2px] rounded-[1px] bg-current" />
      <span className="w-[2px] rounded-[1px] bg-current" />
      <span className="w-[2px] rounded-[1px] bg-current" />
      {count >= 5 && <span className="w-[2px] rounded-[1px] bg-current" />}
      {count >= 6 && <span className="w-[2px] rounded-[1px] bg-current" />}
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
      className="relative z-0 mb-4 break-inside-avoid hover:z-10 motion-safe:animate-[visuals-fade-up_0.55s_ease-out_backwards] md:mb-5"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="tile-grow peer overflow-hidden rounded-[2px]">
        <Image
          src={src}
          alt={caption}
          width={640}
          height={800}
          quality={70}
          className="h-auto w-full"
          sizes={sizes}
          priority={priority}
          loading={priority ? "eager" : "lazy"}
        />
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-3 text-muted transition-colors duration-[var(--duration-default)] peer-hover:text-foreground">
        <p className="min-w-0 text-xs leading-snug">{caption}</p>
        <p className="shrink-0 text-xs tabular-nums">{year}</p>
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
        <p className="text-sm text-muted">No visuals yet.</p>
      </div>
    );
  }

  const columns = isNarrow ? Math.min(2, rowCount) : rowCount;
  const sizes =
    columns <= 2
      ? "(max-width: 768px) 50vw, 40vw"
      : `(max-width: 768px) 50vw, ${Math.round(100 / columns)}vw`;

  return (
    <div className="relative w-full">
      <div className="absolute right-0 top-[calc(var(--shell-pad-top)*-1)] z-20 flex h-[var(--shell-pad-top)] items-center">
        <RowCountControl
          value={rowCount}
          onChange={(next) => setRowCount(clampRowCount(next))}
        />
      </div>
      <div
        className="w-full gap-4 md:gap-5"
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
