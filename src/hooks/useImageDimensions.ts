"use client";

import { useEffect, useState } from "react";
import { withBasePath } from "@/lib/base-path";

export type ImageDimensions = {
  width: number;
  height: number;
};

export function useImageDimensions(sources: string[]) {
  const [dimensions, setDimensions] = useState<Record<string, ImageDimensions>>({});
  const sourceKey = sources.join("|");

  useEffect(() => {
    let cancelled = false;

    for (const src of sources) {
      const img = new window.Image();
      img.onload = () => {
        if (cancelled) return;
        setDimensions((current) => {
          if (current[src]) return current;
          return {
            ...current,
            [src]: { width: img.naturalWidth, height: img.naturalHeight },
          };
        });
      };
      // A broken image shouldn't keep the whole row on its loading skeleton.
      img.onerror = () => {
        if (cancelled) return;
        setDimensions((current) =>
          current[src] ? current : { ...current, [src]: { width: 1, height: 1 } },
        );
      };
      img.src = withBasePath(src);
    }

    return () => {
      cancelled = true;
    };
  }, [sourceKey, sources]);

  return dimensions;
}

export function getAspectRatio(
  dimensions: Record<string, ImageDimensions>,
  src: string,
  fallback = 1,
): number {
  const size = dimensions[src];
  if (!size || size.height === 0) return fallback;
  return size.width / size.height;
}
