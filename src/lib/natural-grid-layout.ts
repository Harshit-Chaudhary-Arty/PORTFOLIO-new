const GAP = 6;
const TARGET_HEIGHT = 220;
const MIN_HEIGHT = 160;
const MAX_SINGLE_HEIGHT = 320;

export type TileLayout = {
  src: string;
  width: number;
  height: number;
};

function aspectOf(aspects: Record<string, number>, src: string) {
  return aspects[src] ?? 1.2;
}

export function buildNaturalRowLayout(
  images: string[],
  aspects: Record<string, number>,
  containerWidth: number,
): { tiles: TileLayout[]; hiddenCount: number } {
  if (images.length === 0 || containerWidth <= 0) {
    return { tiles: [], hiddenCount: 0 };
  }

  let count = 0;
  let used = 0;

  for (const src of images) {
    const tileWidth = TARGET_HEIGHT * aspectOf(aspects, src);
    const gap = count > 0 ? GAP : 0;
    if (count > 0 && used + gap + tileWidth > containerWidth) break;
    used += gap + tileWidth;
    count += 1;
    if (count === 1 && tileWidth > containerWidth) break;
  }

  count = Math.max(1, count);

  const visible = images.slice(0, count);
  const hiddenCount = images.length - count;
  const gaps = GAP * Math.max(0, visible.length - 1);
  let height = TARGET_HEIGHT;
  let widths = visible.map((src) => height * aspectOf(aspects, src));
  const rawWidth = widths.reduce((sum, width) => sum + width, 0) + gaps;

  if (visible.length === 1 && hiddenCount === 0) {
    const aspect = aspectOf(aspects, visible[0]);
    height = Math.min(MAX_SINGLE_HEIGHT, Math.max(MIN_HEIGHT, containerWidth / aspect));
    widths = [Math.min(containerWidth, height * aspect)];
  } else if (rawWidth > containerWidth) {
    const scale =
      (containerWidth - gaps) / widths.reduce((sum, width) => sum + width, 0);
    height = Math.min(TARGET_HEIGHT, Math.max(1, TARGET_HEIGHT * scale));
    widths = visible.map((src) => height * aspectOf(aspects, src));
  }

  return {
    tiles: visible.map((src, index) => ({
      src,
      width: widths[index],
      height,
    })),
    hiddenCount,
  };
}
