import { withBasePath } from "@/lib/base-path";

/** Static-export loader: serve the saved (already WebP) files as-is. */
export default function imageLoader({ src }: { src: string }): string {
  return withBasePath(src);
}
