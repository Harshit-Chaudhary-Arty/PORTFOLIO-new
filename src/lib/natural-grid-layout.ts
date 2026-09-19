import { MAX_ROW_IMAGES } from "@/lib/project-row-layout";

const GAP = 6;
const TARGET_HEIGHT = 220;
const MIN_HEIGHT = 160;
const MAX_HEIGHT = 260;
const MAX_SINGLE_HEIGHT = 320;

export type TileLayout = {
  src: string;
  width: number;
  height: number;
};

export function buildNaturalRowLayout(
  images: string[],
  aspects: Record<string, number>,
  containerWidth: number,
): { tiles: TileLayout[]; hiddenCount: number } {
  const visible = images.slice(0, MAX_ROW_IMAGES);
  const hiddenCount = Math.max(0, images.length - MAX_ROW_IMAGES);

  if (visible.length === 0 || containerWidth <= 0) {
    return { tiles: [], hiddenCount };
  }

  if (visible.length === 1) {
    const aspect = aspects[visible[0]] ?? 1.2;
    const height = Math.min(
      MAX_SINGLE_HEIGHT,
      Math.max(MIN_HEIGHT, containerWidth / aspect),
    );
    return {
      tiles: [{ src: visible[0], width: containerWidth, height }],
      hiddenCount,
    };
  }

  let heights = visible.map(() => TARGET_HEIGHT);
  let widths = visible.map((src) => TARGET_HEIGHT * (aspects[src] ?? 1));

  const totalGaps = GAP * (visible.length - 1);
  const totalWidth = widths.reduce((sum, w) => sum + w, 0) + totalGaps;

  if (totalWidth > containerWidth) {
    const scale = (containerWidth - totalGaps) / widths.reduce((sum, w) => sum + w, 0);
    widths = widths.map((w) => w * scale);
    heights = heights.map(() => TARGET_HEIGHT * scale);
  } else if (totalWidth < containerWidth * 0.85) {
    const scale = Math.min(
      MAX_HEIGHT / TARGET_HEIGHT,
      (containerWidth - totalGaps) / widths.reduce((sum, w) => sum + w, 0),
    );
    if (scale > 1) {
      widths = widths.map((w) => w * scale);
      heights = heights.map(() => TARGET_HEIGHT * scale);
    }
  }

  return {
    tiles: visible.map((src, index) => ({
      src,
      width: widths[index],
      height: heights[index],
    })),
    hiddenCount,
  };
}
