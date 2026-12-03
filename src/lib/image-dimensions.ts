import fs from "fs";
import path from "path";
import sharp from "sharp";
import type { ImageDimensions } from "@/hooks/useImageDimensions";

/**
 * Read width/height for files under /public (header only, very fast).
 * Runs on the server so the browser doesn't have to download every image
 * just to lay out the grid.
 */
export async function getImageDimensionsMap(
  srcs: string[],
): Promise<Record<string, ImageDimensions>> {
  const unique = [...new Set(srcs)].filter(
    (src) => src.startsWith("/media/") && !src.includes("..") && !src.endsWith(".svg"),
  );

  const entries = await Promise.all(
    unique.map(async (src) => {
      const filePath = path.join(process.cwd(), "public", src);
      if (!fs.existsSync(filePath)) return null;
      try {
        const { width, height } = await sharp(filePath).metadata();
        return width && height ? ([src, { width, height }] as const) : null;
      } catch {
        return null;
      }
    }),
  );

  return Object.fromEntries(entries.filter((e) => e !== null));
}
