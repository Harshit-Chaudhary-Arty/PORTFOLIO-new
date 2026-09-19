"use client";

import { useEffect, useState } from "react";

export type CaptionTone = "light" | "dark";

/**
 * Samples the bottom-left region of an image and returns whether
 * caption text should be light (on dark pixels) or dark (on light pixels).
 */
export function useCaptionTone(src: string): CaptionTone {
  const [tone, setTone] = useState<CaptionTone>("light");

  useEffect(() => {
    let cancelled = false;

    const img = new window.Image();
    img.decoding = "async";

    img.onload = () => {
      if (cancelled) return;

      try {
        const sampleW = Math.max(8, Math.floor(img.naturalWidth * 0.28));
        const sampleH = Math.max(8, Math.floor(img.naturalHeight * 0.18));
        const sx = Math.floor(img.naturalWidth * 0.04);
        const sy = Math.max(0, img.naturalHeight - sampleH - Math.floor(img.naturalHeight * 0.04));

        const canvas = document.createElement("canvas");
        canvas.width = sampleW;
        canvas.height = sampleH;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(img, sx, sy, sampleW, sampleH, 0, 0, sampleW, sampleH);
        const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

        let total = 0;
        const pixels = sampleW * sampleH;
        for (let i = 0; i < data.length; i += 4) {
          // Relative luminance
          total += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        }

        const average = total / pixels;
        if (!cancelled) {
          setTone(average < 145 ? "light" : "dark");
        }
      } catch {
        // Tainted canvas / decode issues — default to light text
        if (!cancelled) setTone("light");
      }
    };

    img.onerror = () => {
      if (!cancelled) setTone("light");
    };

    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  return tone;
}
