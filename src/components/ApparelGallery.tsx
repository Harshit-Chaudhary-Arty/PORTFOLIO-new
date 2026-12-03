"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ApparelImage } from "@/lib/apparel-image";

const COLUMN_OPTIONS = [5, 6, 7] as const;
const DEFAULT_COLUMNS = 6;
const STORAGE_KEY = "apparels-column-count-v5";
const EAGER_COUNT = 6;

type ApparelGalleryProps = {
  images: ApparelImage[];
};

function ColumnBars({ count }: { count: 5 | 6 | 7 }) {
  return (
    <span aria-hidden className="inline-flex h-3.5 items-stretch gap-[3px]">
      <span className="w-[2px] rounded-[1px] bg-current" />
      <span className="w-[2px] rounded-[1px] bg-current" />
      <span className="w-[2px] rounded-[1px] bg-current" />
      <span className="w-[2px] rounded-[1px] bg-current" />
      <span className="w-[2px] rounded-[1px] bg-current" />
      {count >= 6 && <span className="w-[2px] rounded-[1px] bg-current" />}
      {count >= 7 && <span className="w-[2px] rounded-[1px] bg-current" />}
    </span>
  );
}

export function ApparelGallery({ images }: ApparelGalleryProps) {
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [isNarrow, setIsNarrow] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const stored = Number(raw);
    if (COLUMN_OPTIONS.includes(stored as 5 | 6 | 7)) {
      setColumns(stored);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, String(columns));
  }, [columns]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const sync = () => setIsNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (images.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-muted">No apparels yet.</p>
      </div>
    );
  }

  const count = isNarrow ? 2 : columns;
  const sizes =
    count <= 2
      ? "(max-width: 768px) 50vw, 40vw"
      : `(max-width: 768px) 50vw, ${Math.round(100 / count)}vw`;

  return (
    <div className="relative w-full">
      <div className="absolute right-0 top-[calc(var(--shell-pad-top)*-1)] z-20 flex h-[var(--shell-pad-top)] items-center">
        <div className="flex items-center gap-3" role="radiogroup" aria-label="Gallery columns">
          {COLUMN_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={count === option}
              aria-label={`${option} columns`}
              onClick={() => setColumns(option)}
              className={`p-0.5 transition-colors duration-[var(--duration-default)] ${
                columns === option ? "text-foreground" : "text-subtle hover:text-muted"
              }`}
            >
              <ColumnBars count={option} />
            </button>
          ))}
        </div>
      </div>
      <div
        className="grid w-full"
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      >
        {images.map((image, index) => {
          const priority = index < EAGER_COUNT;
          return (
            <article
              key={image.file}
              className="relative z-0 min-w-0 hover:z-10 motion-safe:animate-[visuals-fade-up_0.55s_ease-out_backwards]"
              style={{ animationDelay: `${Math.min(index, 12) * 70}ms` }}
            >
              <div className="tile-grow overflow-hidden rounded-[2px]">
                <Image
                  src={image.src}
                  alt=""
                  width={800}
                  height={800}
                  quality={70}
                  sizes={sizes}
                  priority={priority}
                  loading={priority ? "eager" : "lazy"}
                  className="block h-auto w-full min-w-0"
                />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
