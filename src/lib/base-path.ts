/** Set at build time for GitHub Pages project sites (e.g. "/PORTFOLIO-new"). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a root-relative public path (e.g. /media/a.webp) with the base path. */
export function withBasePath(src: string): string {
  if (!BASE_PATH || !src.startsWith("/") || src.startsWith("//")) return src;
  if (src === BASE_PATH || src.startsWith(`${BASE_PATH}/`)) return src;
  return `${BASE_PATH}${src}`;
}
