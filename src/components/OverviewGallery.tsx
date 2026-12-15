"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { OverviewGalleryImage } from "@/lib/overview-images";
import { useStartLoaderDone } from "@/lib/start-loader-store";

type OverviewGalleryProps = {
  images: OverviewGalleryImage[];
};

export function OverviewGallery({ images }: OverviewGalleryProps) {
  const startDone = useStartLoaderDone();
  const gridRef = useRef<HTMLUListElement>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const frameRef = useRef(0);
  const popsRef = useRef(new Map<HTMLImageElement, number>());

  const paintNearby = () => {
    frameRef.current = 0;
    const grid = gridRef.current;
    const pointer = pointerRef.current;
    if (!grid) return;

    const tileSize =
      Number.parseFloat(getComputedStyle(grid).getPropertyValue("--overview-tile")) ||
      58;
    const radius = tileSize * 2.1;

    const now = performance.now();

    grid.querySelectorAll("li").forEach((tile) => {
      const image = tile.querySelector("img");
      if (!image) return;

      let hoverAmount: number | null = null;
      if (pointer) {
        const rect = tile.getBoundingClientRect();
        const dx = pointer.x - (rect.left + rect.width / 2);
        const dy = pointer.y - (rect.top + rect.height / 2);
        const distance = Math.hypot(dx, dy);
        if (distance < radius) {
          hoverAmount = Math.max(0, (distance / radius - 0.45) / 0.55);
        }
      }

      const popUntil = popsRef.current.get(image);
      const popping = popUntil !== undefined && popUntil > now;
      if (popUntil !== undefined && popUntil <= now) popsRef.current.delete(image);

      // Dark/mono tiles barely change on grayscale alone, so resting stays dim
      // and active tiles get a brightness + saturation lift for real contrast.
      const resting =
        "grayscale(1) brightness(0.52) contrast(0.92) saturate(0)";
      const active = (amount: number) => {
        const grey = amount.toFixed(3);
        const lift = (1.18 - amount * 0.18).toFixed(3);
        const sat = (1.35 - amount * 1.35).toFixed(3);
        return `grayscale(${grey}) brightness(${lift}) contrast(1.08) saturate(${sat})`;
      };

      if (hoverAmount !== null) {
        image.style.transitionDelay = "0ms";
        image.style.transitionDuration = "180ms";
        image.style.filter = active(hoverAmount);
        return;
      }

      if (popping) {
        image.style.transitionDelay = "0ms";
        image.style.transitionDuration = "220ms";
        image.style.filter = active(0);
        return;
      }

      image.style.filter = resting;
      image.style.transitionDelay = "";
      image.style.transitionDuration = "";
    });
  };

  const queuePaint = () => {
    if (frameRef.current) return;
    frameRef.current = window.requestAnimationFrame(paintNearby);
  };

  useEffect(() => {
    if (!startDone) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer = 0;
    const fadeTimers = new Set<number>();

    const pop = () => {
      const grid = gridRef.current;
      if (grid) {
        const tiles = [...grid.querySelectorAll("li")];
        const tileSize =
          Number.parseFloat(
            getComputedStyle(grid).getPropertyValue("--overview-tile"),
          ) || 58;
        const reach = tileSize * 1.35;
        const origin = tiles[Math.floor(Math.random() * tiles.length)];
        if (origin) {
          const originRect = origin.getBoundingClientRect();
          const originX = originRect.left + originRect.width / 2;
          const originY = originRect.top + originRect.height / 2;
          const until = performance.now() + 380 + Math.random() * 280;

          tiles.forEach((tile) => {
            const image = tile.querySelector("img");
            if (!image) return;
            const rect = tile.getBoundingClientRect();
            const distance = Math.hypot(
              originX - (rect.left + rect.width / 2),
              originY - (rect.top + rect.height / 2),
            );
            if (distance <= reach) popsRef.current.set(image, until);
          });

          queuePaint();
          const fadeTimer = window.setTimeout(() => {
            fadeTimers.delete(fadeTimer);
            queuePaint();
          }, 1100);
          fadeTimers.add(fadeTimer);
        }
      }
      timer = window.setTimeout(pop, 220 + Math.random() * 320);
    };

    timer = window.setTimeout(pop, 180);
    return () => {
      window.clearTimeout(timer);
      fadeTimers.forEach((id) => window.clearTimeout(id));
    };
  }, [startDone, images.length]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const sync = () => {
      const columns = getComputedStyle(grid).gridTemplateColumns.split(" ");
      const tile = Number.parseFloat(columns[0] ?? "");
      if (Number.isFinite(tile) && tile > 0) {
        grid.style.setProperty("--overview-tile", `${tile}px`);
        grid.parentElement?.style.setProperty("--overview-tile", `${tile}px`);
      }
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(grid);
    return () => {
      observer.disconnect();
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    };
  }, [images.length]);

  if (images.length === 0) return null;

  return (
    <section
      aria-label="Design gallery"
      data-reveal-gate={startDone ? "open" : "closed"}
      className="relative mt-16 overflow-hidden md:mt-20"
    >
      <div
        className="overflow-hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{
          maxHeight:
            "calc(var(--overview-tile, 58px) * 5 + 1.5rem)",
        }}
      >
        <ul
          ref={gridRef}
          className="grid grid-cols-[repeat(auto-fill,minmax(52px,1fr))] gap-1 opacity-70 sm:grid-cols-[repeat(auto-fill,minmax(58px,1fr))] md:gap-1.5"
          style={{ gridAutoRows: "var(--overview-tile, 58px)" }}
          onPointerMove={(event) => {
            pointerRef.current = { x: event.clientX, y: event.clientY };
            queuePaint();
          }}
          onPointerLeave={() => {
            pointerRef.current = null;
            queuePaint();
          }}
        >
          {images.map((image, index) => (
            <li
              key={image.src}
              className={`group relative h-full overflow-hidden rounded-[2px] bg-transparent motion-safe:animate-[visuals-fade-up_0.55s_ease-out_backwards] ${
                image.shape === "wide" ? "col-span-3" : ""
              }`}
              style={{ animationDelay: `${420 + Math.min(index, 24) * 28}ms` }}
            >
              <Image
                src={image.src}
                alt=""
                fill
                quality={75}
                sizes={image.shape === "wide" ? "280px" : "96px"}
                className="object-cover transition-[filter] delay-500 duration-[1400ms] ease-out [filter:grayscale(1)_brightness(0.52)_contrast(0.92)_saturate(0)]"
                loading="eager"
              />
            </li>
          ))}
        </ul>
        <div
          aria-hidden
          className="overview-gallery-fade pointer-events-none sticky bottom-0 z-30 -mt-80 h-80"
        />
      </div>

      <div
        aria-hidden
        className="overview-gallery-fade-top pointer-events-none absolute inset-x-0 top-0 z-30 h-28"
      />

      <div
        aria-hidden
        className="overview-gallery-fade pointer-events-none absolute inset-x-0 bottom-0 z-30 h-80"
      />
    </section>
  );
}
