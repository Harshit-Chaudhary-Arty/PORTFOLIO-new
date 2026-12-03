"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { getAspectRatio, useImageDimensions } from "@/hooks/useImageDimensions";
import { buildNaturalRowLayout } from "@/lib/natural-grid-layout";
import { useRevealGateOpen } from "@/components/RevealGate";
import { gsap } from "@/lib/gsap-setup";

type ProjectImageMosaicProps = {
  images: string[];
  title: string;
  priority?: boolean;
  onImageClick: (index: number) => void;
  onRowWidth?: (width: number) => void;
};

/** Row-reveal starting state. Blur strength comes from --reveal-blur in globals.css. */
function getHiddenState() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(
    "--reveal-blur",
  );
  const blur = Math.max(0, parseFloat(raw) || 0);
  return { opacity: 0, y: 36, filter: `blur(${blur}px)` };
}
// Safety net: if an image never reports loaded, reveal the row anyway.
const REVEAL_TIMEOUT_MS = 5000;
// Start downloading a row's images this far before it scrolls into view.
const PRELOAD_MARGIN = "1500px 0px";

function getScroller() {
  return document.querySelector<HTMLElement>("[data-lenis-work-scroll]");
}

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
  const gateOpen = useRevealGateOpen();
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());
  const dimensions = useImageDimensions(images);

  const markLoaded = useCallback((src: string) => {
    setLoaded((current) =>
      current.has(src) ? current : new Set(current).add(src),
    );
  }, []);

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

  // The row is only revealed once every visible tile's image has downloaded,
  // so images never pop in one by one inside an already-visible row.
  const imagesReady =
    tiles.length > 0 && tiles.every((tile) => loaded.has(tile.src));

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

  // Begin downloading this row's images shortly before it is scrolled to.
  useEffect(() => {
    if (near) return;
    const node = containerRef.current;
    if (!node) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { root: getScroller(), rootMargin: PRELOAD_MARGIN, threshold: 0 },
    );
    io.observe(node);

    return () => io.disconnect();
  }, [near]);

  // Fade tiles in once the row is on screen AND all its images are loaded.
  // IntersectionObserver reports each row on its own, so rows never interfere
  // with each other (unlike a global ScrollTrigger.refresh()).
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

    const hidden = getHiddenState();
    let tween: gsap.core.Tween | null = null;
    let inView = false;
    let timedOut = false;
    let timer: number | undefined;

    const ctx = gsap.context(() => {
      if (!revealedRef.current) gsap.set(tileNodes, hidden);

      tween = gsap.to(tileNodes, {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        // Drop the filter once settled so tiles aren't left on a blur layer.
        clearProps: "filter",
        duration: 0.75,
        ease: "power2.out",
        stagger: { each: 0.1, from: "start" },
        paused: true,
      });
    }, row);

    const tryReveal = () => {
      if (revealedRef.current || !tween) return;
      if (gateOpen && inView && (imagesReady || timedOut)) {
        revealedRef.current = true;
        tween.play(0);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry || !tween) return;

        if (entry.isIntersecting) {
          inView = true;
          // Safety net counts from the moment the row is actually on screen.
          if (timer === undefined && !revealedRef.current) {
            timer = window.setTimeout(() => {
              timedOut = true;
              tryReveal();
            }, REVEAL_TIMEOUT_MS);
          }
          tryReveal();
          return;
        }

        inView = false;
        window.clearTimeout(timer);
        timer = undefined;
        timedOut = false;

        // Re-arm only when the row leaves through the bottom (scrolling up),
        // so it animates again on the way back down. Leaving through the top
        // keeps it visible.
        const bottom = entry.rootBounds?.bottom ?? window.innerHeight;
        if (revealedRef.current && entry.boundingClientRect.top >= bottom) {
          revealedRef.current = false;
          tween.pause(0);
          gsap.set(tileNodes, hidden);
        }
      },
      { root: getScroller(), threshold: 0 },
    );
    io.observe(row);

    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      ctx.revert();
    };
  }, [allMeasured, tilesKey, tiles.length, imagesReady, gateOpen]);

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
                    {...(priority && index === 0
                      ? { priority: true }
                      : { loading: near ? "eager" : "lazy" })}
                    onLoad={() => markLoaded(tile.src)}
                    onError={() => markLoaded(tile.src)}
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
