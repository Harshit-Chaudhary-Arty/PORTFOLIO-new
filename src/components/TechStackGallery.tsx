"use client";

import Image from "next/image";
import type { TechStackItem } from "@/lib/schemas/tech-stack";

type TechStackGalleryProps = {
  items: TechStackItem[];
};

function TechStackCard({
  item,
  priority,
  index,
}: {
  item: TechStackItem;
  priority?: boolean;
  index: number;
}) {
  const delayMs = Math.min(index, 12) * 60;

  return (
    <article
      className="flex flex-col gap-2 motion-safe:animate-[visuals-fade-up_0.55s_ease-out_backwards]"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <h3 className="text-xs leading-snug text-foreground">{item.title}</h3>

      {item.image ? (
        <div className="tile-grow overflow-hidden rounded-[2px]">
          <Image
            src={item.image}
            alt={item.title}
            width={640}
            height={400}
            quality={70}
            className="h-auto w-full"
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
            priority={priority}
            loading={priority ? "eager" : "lazy"}
          />
        </div>
      ) : (
        <div className="flex aspect-[4/3] w-full items-center justify-center rounded-[2px] border border-dashed border-border">
          <span className="text-xs text-subtle">No image</span>
        </div>
      )}

      {item.subtitle ? (
        <p className="line-clamp-2 text-xs leading-snug text-muted">
          {item.subtitle}
        </p>
      ) : null}
    </article>
  );
}

export function TechStackGallery({ items }: TechStackGalleryProps) {
  if (items.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-muted">No tech stack items yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 md:gap-x-5 lg:grid-cols-5 xl:grid-cols-6 md:gap-y-10">
      {items.map((item, index) => (
        <TechStackCard
          key={item.slug}
          item={item}
          priority={index < 4}
          index={index}
        />
      ))}
    </div>
  );
}
