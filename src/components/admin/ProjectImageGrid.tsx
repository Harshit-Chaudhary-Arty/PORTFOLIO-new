"use client";

type ProjectImageGridProps = {
  images: string[];
  onReorder: (images: string[]) => void;
  onRemove: (path: string) => void;
};

function moveImage(images: string[], index: number, direction: "left" | "right"): string[] {
  const targetIndex = direction === "left" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= images.length) return images;

  const next = [...images];
  [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
  return next;
}

export function ProjectImageGrid({
  images,
  onReorder,
  onRemove,
}: ProjectImageGridProps) {
  if (images.length === 0) return null;

  return (
    <div>
      <p className="mb-3 text-xs text-muted">
        Use arrows to reorder · first image is the cover
      </p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {images.map((path, index) => (
          <div
            key={path}
            className={`relative overflow-hidden rounded-lg border bg-surface ${
              index === 0 ? "border-foreground" : "border-border"
            }`}
          >
            <button
              type="button"
              onClick={() => onRemove(path)}
              className="absolute top-2 left-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-sm text-white transition-colors hover:bg-black"
              aria-label="Delete image"
            >
              ×
            </button>

            {index === 0 && (
              <span className="absolute top-2 right-2 z-10 rounded bg-foreground px-2 py-0.5 text-[10px] text-background">
                Cover
              </span>
            )}

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={path} alt="" className="aspect-[4/3] w-full object-cover" />

            <div className="flex items-center justify-between border-t border-border p-1.5">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => onReorder(moveImage(images, index, "left"))}
                className="flex h-8 w-8 items-center justify-center rounded text-sm text-muted transition-colors hover:text-foreground disabled:opacity-25"
                aria-label="Move left"
              >
                ←
              </button>
              <span className="text-[10px] text-subtle">{index + 1}</span>
              <button
                type="button"
                disabled={index === images.length - 1}
                onClick={() => onReorder(moveImage(images, index, "right"))}
                className="flex h-8 w-8 items-center justify-center rounded text-sm text-muted transition-colors hover:text-foreground disabled:opacity-25"
                aria-label="Move right"
              >
                →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
