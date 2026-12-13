import { getOrderedImages } from "@/lib/admin/image-order";
import { listAdCampaigns } from "@/lib/ads";
import { listApparelImages } from "@/lib/apparels";
import { getImageDimensionsMap } from "@/lib/image-dimensions";
import { getAllProjects } from "@/lib/projects";

const DESIGN_ORDER = ["visuals", "apparels", "logos", "creatives", "ads"] as const;

export type OverviewGalleryImage = {
  src: string;
  shape: "square" | "wide" | "tall";
};

function usable(src: string) {
  return (
    Boolean(src) &&
    !src.includes("placeholder") &&
    !src.startsWith("/media/tech-stack/") &&
    !src.endsWith(".svg")
  );
}

/** Design stills in category and project order, including ads. */
export function listOverviewGalleryImages(): string[] {
  const seen = new Set<string>();
  const images: string[] = [];

  const add = (src: string) => {
    if (!usable(src) || seen.has(src)) return;
    seen.add(src);
    images.push(src);
  };

  const projects = getAllProjects();
  let apparelIndex = 0;
  let adIndex = 0;

  const keepEveryOther = (kind: "apparel" | "ad") => {
    if (kind === "apparel") {
      const keep = apparelIndex % 2 === 0;
      apparelIndex += 1;
      return keep;
    }
    const keep = adIndex % 2 === 0;
    adIndex += 1;
    return keep;
  };

  const isTee = (src: string, slug = "") =>
    src.includes("/apparels/") ||
    src.includes("tee") ||
    slug.includes("tee") ||
    slug.includes("apparel");

  for (const category of DESIGN_ORDER) {
    for (const project of projects) {
      if (project.category !== category) continue;
      for (const src of getOrderedImages(project.cover, project.gallery)) {
        if (isTee(src, project.slug) && !keepEveryOther("apparel")) continue;
        if (
          (project.category === "ads" || src.includes("/ads/")) &&
          !keepEveryOther("ad")
        ) {
          continue;
        }
        add(src);
      }
    }
  }

  for (const image of listApparelImages()) {
    if (!keepEveryOther("apparel")) continue;
    add(image.src);
  }

  for (const campaign of listAdCampaigns()) {
    for (const src of campaign.images) {
      if (!keepEveryOther("ad")) continue;
      add(src);
    }
  }

  return images;
}

export async function listOverviewGalleryTiles(): Promise<OverviewGalleryImage[]> {
  const images = listOverviewGalleryImages();
  const dimensions = await getImageDimensionsMap(images);

  const tiles: OverviewGalleryImage[] = [];

  for (const src of images) {
    const size = dimensions[src];
    if (!size) continue;

    const ratio = size.width / size.height;
    if (ratio >= 0.9 && ratio <= 1.1) {
      tiles.push({ src, shape: "square" });
      continue;
    }

    tiles.push({
      src,
      shape: ratio > 1.1 ? "wide" : "tall",
    });
  }

  return tiles;
}
