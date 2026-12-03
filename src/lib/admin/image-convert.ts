import sharp from "sharp";

/** Longest allowed width; larger uploads are scaled down (never enlarged). */
const MAX_WIDTH = 2560;
const WEBP_QUALITY = 82;

/** Replace whatever extension a file name has with `.webp`. */
export function toWebpName(fileName: string): string {
  const base = fileName.replace(/\.[^./\\]+$/, "");
  return `${base || "image"}.webp`;
}

/**
 * Convert any uploaded raster image (jpg, png, gif, avif, webp...) to WebP.
 * Applies EXIF rotation, caps the width, and keeps animation for gifs.
 * Images that are already WebP and within the size cap are left untouched.
 */
export async function convertToWebp(input: Buffer): Promise<Buffer> {
  const meta = await sharp(input).metadata();

  if (meta.format === "webp" && (meta.width ?? 0) <= MAX_WIDTH) {
    return input;
  }

  return sharp(input, { animated: true })
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();
}
