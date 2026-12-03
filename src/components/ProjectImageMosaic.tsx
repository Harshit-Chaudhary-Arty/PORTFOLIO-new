"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getAspectRatio, useImageDimensions } from "@/hooks/useImageDimensions";
import { buildNaturalRowLayout } from "@/lib/natural-grid-layout";
import { gsap } from "@/lib/gsap-setup";

type ProjectImageMosaicProps = {
  images: string[];
  title: string;
  priority?: boolean;
  onImageClick: (index: number) => void;
  onRowWidth?: (width: number) => void;
};

const HIDDEN = { opacity: 0, y: 36 };

export function ProjectImageMosaic({
  images,
  title,
  priority = false,
  onImageClick,
  onRowWidth,
}: ProjectImageMosaicProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  // Survives tile re-layouts (e.g. window resize) so a row that already faded
  // in doesn't hide and replay its animation every time the layout changes.
  const revealedRef = useRef(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const dimensions = useImageDimensions(images);

  const aspects = Object.fromEntries(
    images.map((src) => [src, getAspectRatio(dimensions, src)]),
  );

  const allMeasured = images.every((src) => dimensions[src]);
  const { tiles, hiddenCount } = buildNaturalRowLayout(
    images,
    aspects,
    containerWidth,
  );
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
      const width = Math.round(entries[0]?.contentRect.width ?? 0);
      // Ignore sub-pixel jitter so the layout doesn't flip back and forth.
      setContainerWidth((current) =>
        Math.abs(current - width) < 2 ? current : width,
      );
    });

    observer.observe(node);
    setContainerWidth(Math.round(node.getBoundingClientRect().width));

    return () => observer.disconnect();
  }, []);

  // Fade tiles in when the row scrolls into view. IntersectionObserver reports
  // each row on its own, so rows never interfere with each other (unlike a
  // global ScrollTrigger.refresh(), which re-fired every row's animation).
  useLayoutEffect(() => {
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

    // Already revealed earlier: just keep the new tiles visible, no replay.
    if (revealedRef.current) {
      gsap.set(tileNodes, { opacity: 1, y: 0 });
    }

    const scroller =
      document.querySelector<HTMLElement>("[data-lenis-work-scroll]") ?? null;

    let tween: gsap.core.Tween | null = null;

    const ctx = gsap.context(() => {
      if (!revealedRef.current) gsap.set(tileNodes, HIDDEN);

      tween = gsap.to(tileNodes, {
        opacity: 1,
        y: 0,
        duration: 0.75,
        ease: "power2.out",
        stagger: { each: 0.1, from: "start" },
        paused: true,
      });
    }, row);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry || !tween) return;

        if (entry.isIntersecting) {
          if (!revealedRef.current) {
            revealedRef.current = true;
            tween.play(0);
          }
          return;
        }

        // Re-arm only when the row leaves through the bottom (scrolling up),
        // so it animates again on the way back down. Leaving through the top
        // keeps it visible.
        const bottom = entry.rootBounds?.bottom ?? window.innerHeight;
        if (revealedRef.current && entry.boundingClientRect.top >= bottom) {
          revealedRef.current = false;
          tween.pause(0);
          gsap.set(tileNodes, HIDDEN);
        }
      },
      { root: scroller, threshold: 0 },
    );
    io.observe(row);

    return () => {
      io.disconnect();
      ctx.revert();
    };
  }, [allMeasured, tilesKey, tiles.length]);

  const isLastWithMore = (index: number) =>
    hiddenCount > 0 && index === tiles.length - 1;

  return (
    <div ref={containerRef} className="w-full">
      {!allMeasured || tiles.length === 0 ? (
        <div className="flex h-[220px] w-full gap-1.5">
          {images.slice(0, 4).map((src, index) => (
            <div
              key={src}
              className="animate-pulse flex-1 rounded-[2px] bg-surface"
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
                onClick={() =>
                  onImageClick(moreTile ? tiles.length : index)
                }
                className="relative z-0 shrink-0 opacity-0 will-change-transform hover:z-10"
                style={{
                  width: tile.width,
                  height: tile.height,
                }}
              >
                <div className="tile-grow absolute inset-0 overflow-hidden rounded-[2px]">
                  <Image
                    src={tile.src}
                    alt={`${title} - ${index + 1}`}
                    fill
                    className={`object-cover ${moreTile ? "opacity-45" : ""}`}
                    sizes={`${Math.round(tile.width)}px`}
                    priority={priority && index === 0}
                  />
                  {moreTile && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                      <span className="text-sm text-white">
                        +{hiddenCount}
                      </span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
