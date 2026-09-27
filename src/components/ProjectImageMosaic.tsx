"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { getAspectRatio, useImageDimensions } from "@/hooks/useImageDimensions";
import { buildNaturalRowLayout } from "@/lib/natural-grid-layout";
import { gsap, ScrollTrigger } from "@/lib/gsap-setup";

type ProjectImageMosaicProps = {
  images: string[];
  hiddenCount: number;
  title: string;
  priority?: boolean;
  onImageClick: (index: number, isMoreTile: boolean) => void;
  onRowWidth?: (width: number) => void;
};

export function ProjectImageMosaic({
  images,
  hiddenCount,
  title,
  priority = false,
  onImageClick,
  onRowWidth,
}: ProjectImageMosaicProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const dimensions = useImageDimensions(images);

  const aspects = Object.fromEntries(
    images.map((src) => [src, getAspectRatio(dimensions, src)]),
  );

  const allMeasured = images.every((src) => dimensions[src]);
  const { tiles } = buildNaturalRowLayout(images, aspects, containerWidth);
  const tilesKey = tiles.map((tile) => tile.src).join("|");

  const rowWidth =
    tiles.reduce((sum, tile) => sum + tile.width, 0) +
    Math.max(0, tiles.length - 1) * 6;

  useEffect(() => {
    if (!allMeasured || rowWidth <= 0) return;
    onRowWidth?.(rowWidth);
  }, [allMeasured, rowWidth, onRowWidth]);
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      setContainerWidth(width);
    });

    observer.observe(node);
    setContainerWidth(node.getBoundingClientRect().width);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || !allMeasured || tiles.length === 0) return;

    const tileNodes = row.querySelectorAll<HTMLElement>("[data-reveal-tile]");
    if (tileNodes.length === 0) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      gsap.set(tileNodes, { opacity: 1, y: 0 });
      return;
    }

    const scroller =
      document.querySelector<HTMLElement>("[data-lenis-work-scroll]") ??
      undefined;

    const ctx = gsap.context(() => {
      gsap.set(tileNodes, { opacity: 0, y: 36 });

      const tween = gsap.to(tileNodes, {
        opacity: 1,
        y: 0,
        duration: 0.75,
        ease: "power2.out",
        stagger: {
          each: 0.1,
          from: "start",
        },
        paused: true,
      });

      const show = () => {
        tween.play(0);
      };

      // Reset only when the row leaves through the bottom (scroll up).
      // Do not reset when it exits the top — keeps the top row visible on the way back.
      const hideOffscreenBottom = () => {
        tween.pause(0);
        gsap.set(tileNodes, { opacity: 0, y: 36 });
      };

      ScrollTrigger.create({
        trigger: row,
        scroller,
        start: "top bottom",
        end: "bottom top",
        invalidateOnRefresh: true,
        onEnter: show,
        onEnterBack: () => {
          // Only re-animate if it was reset after leaving the bottom
          if (tween.progress() === 0) show();
        },
        onLeaveBack: hideOffscreenBottom,
      });

      // Already in / peeking into view on first load
      const viewHeight = scroller?.clientHeight ?? window.innerHeight;
      if (row.getBoundingClientRect().top < viewHeight) {
        show();
      }
    }, row);

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => ctx.revert();
  }, [allMeasured, tilesKey, tiles.length]);

  const isLastWithMore = (index: number) =>
    hiddenCount > 0 && index === tiles.length - 1;

  return (
    <div ref={containerRef} className="w-full">
      {!allMeasured || tiles.length === 0 ? (
        <div className="flex h-[200px] w-full gap-1.5">
          {images.slice(0, 4).map((src, index) => (
            <div
              key={src}
              className="animate-pulse flex-1 rounded-xl bg-surface"
              style={{ animationDelay: `${index * 80}ms` }}
            />
          ))}
        </div>
      ) : (
        <div ref={rowRef} className="flex w-fit items-end gap-1.5">
          {tiles.map((tile, index) => {
            const moreTile = isLastWithMore(index);

            return (
              <button
                key={tile.src}
                type="button"
                data-reveal-tile
                onClick={() => onImageClick(index, moreTile)}
                className="group relative shrink-0 overflow-hidden rounded-xl opacity-0 will-change-transform"
                style={{
                  width: tile.width,
                  height: tile.height,
                }}
              >
                <Image
                  src={tile.src}
                  alt={`${title} — ${index + 1}`}
                  fill
                  className={`object-cover transition-transform duration-300 ease-[var(--ease-default)] group-hover:scale-[1.03] ${
                    moreTile ? "opacity-45" : ""
                  }`}
                  sizes={`${Math.round(tile.width)}px`}
                  priority={priority && index === 0}
                />
                {moreTile && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <span className="text-xl font-light text-white md:text-2xl">
                      +{hiddenCount}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
