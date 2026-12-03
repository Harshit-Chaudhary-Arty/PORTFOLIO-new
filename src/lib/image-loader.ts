import { withBasePath } from "@/lib/base-path";

// Keep in sync with WIDTHS in scripts/generate-thumbs.mjs
const BUCKETS = [320, 640, 1024, 1600];

/**
 * Static-export loader (GitHub Pages has no image optimizer). Serves the
 * pre-generated smaller copy that fits the requested width; anything larger
 * than the biggest bucket uses the original file.
 */
export default function imageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
}): string {
  if (src.startsWith("/media/") && src.endsWith(".webp")) {
    const bucket = BUCKETS.find((b) => b >= width);
    if (bucket) {
      return withBasePath(`/_thumbs${src.slice(0, -".webp".length)}.${bucket}.webp`);
    }
  }
  return withBasePath(src);
}
