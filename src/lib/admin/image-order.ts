export function getOrderedImages(cover: string, gallery: string[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  for (const path of [cover, ...gallery]) {
    if (!path || path === "/media/placeholder.svg" || seen.has(path)) continue;
    seen.add(path);
    ordered.push(path);
  }

  return ordered;
}

export function orderToCoverAndGallery(images: string[]): {
  cover: string;
  gallery: string[];
} {
  if (images.length === 0) {
    return { cover: "/media/placeholder.svg", gallery: [] };
  }

  return {
    cover: images[0],
    gallery: images.slice(1),
  };
}
