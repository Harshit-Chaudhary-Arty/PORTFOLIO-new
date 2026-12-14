"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageLightbox } from "@/components/ImageLightbox";
import type { TechItem } from "@/lib/schemas/tech-item";

type TechGalleryProps = {
  items: TechItem[];
  label: string;
};

export function TechGallery({ items, label }: TechGalleryProps) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const images = items.flatMap((item) => (item.image ? [item.image] : []));

  if (items.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-muted">No work in {label} yet.</p>
      </div>
    );
  }

  function openAt(src: string) {
    const next = images.indexOf(src);
    if (next < 0) return;
    setIndex(next);
    setOpen(true);
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, itemIndex) => (
          <li
            key={item.slug}
            className="min-w-0 motion-safe:animate-[visuals-fade-up_0.55s_ease-out_backwards]"
            style={{ animationDelay: `${Math.min(itemIndex, 12) * 50}ms` }}
          >
            <p className="mb-3 text-center text-sm text-foreground">{item.title}</p>
            {item.image ? (
              <button
                type="button"
                onClick={() => openAt(item.image)}
                className="tile-grow relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[2px] bg-surface"
                aria-label={`Open ${item.title}`}
              >
                <Image
                  src={item.image}
                  alt=""
                  fill
                  quality={70}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  priority={itemIndex < 4}
                  loading={itemIndex < 4 ? "eager" : "lazy"}
                  className="object-cover"
                />
              </button>
            ) : (
              <div
                aria-hidden
                className="aspect-[4/3] w-full rounded-[2px] bg-[#6b6b6b]"
              />
            )}
            {item.description ? (
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {item.description}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      {images.length > 0 && (
        <ImageLightbox
          images={images}
          initialIndex={index}
          open={open}
          onClose={() => setOpen(false)}
          title={
            items.find((item) => item.image === images[index])?.title ?? label
          }
        />
      )}
    </>
  );
}
