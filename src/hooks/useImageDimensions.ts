"use client";

import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { withBasePath } from "@/lib/base-path";

export type ImageDimensions = {
  width: number;
  height: number;
};

type DimensionMap = Record<string, ImageDimensions>;

const EMPTY: DimensionMap = {};

/**
 * Image sizes measured on the server at build/request time. With these the
 * browser never has to download an image just to learn its aspect ratio.
 */
const ImageDimensionsContext = createContext<DimensionMap>(EMPTY);

export function ImageDimensionsProvider({
  value,
  children,
}: {
  value: DimensionMap;
  children: ReactNode;
}) {
  return createElement(ImageDimensionsContext.Provider, { value }, children);
}

export function useImageDimensions(sources: string[]) {
  const known = useContext(ImageDimensionsContext);
  const [measured, setMeasured] = useState<DimensionMap>(EMPTY);
  // Key by content so a new-but-equal array doesn't restart the measuring.
  const sourceKey = sources.join("|");

  useEffect(() => {
    let cancelled = false;

    // Fallback: only measure in the browser what the server didn't know.
    const pending = sourceKey
      .split("|")
      .filter((src) => src && !known[src]);

    for (const src of pending) {
      const img = new window.Image();
      img.onload = () => {
        if (cancelled) return;
        setMeasured((current) =>
          current[src]
            ? current
            : {
                ...current,
                [src]: { width: img.naturalWidth, height: img.naturalHeight },
              },
        );
      };
      // A broken image shouldn't keep the whole row on its loading skeleton.
      img.onerror = () => {
        if (cancelled) return;
        setMeasured((current) =>
          current[src] ? current : { ...current, [src]: { width: 1, height: 1 } },
        );
      };
      img.src = withBasePath(src);
    }

    return () => {
      cancelled = true;
    };
  }, [sourceKey, known]);

  return useMemo(() => ({ ...measured, ...known }), [measured, known]);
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
