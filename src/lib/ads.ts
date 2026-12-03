import fs from "fs";
import path from "path";
import { slugify } from "@/lib/admin/dev-only";
import { convertToWebp, toWebpName } from "@/lib/admin/image-convert";
import {
  adCampaignSchema,
  type AdCampaign,
} from "@/lib/schemas/ad-campaign";

const ADS_DIR = path.join(process.cwd(), "content", "ads");
const MEDIA_ROOT = path.join(process.cwd(), "public", "media", "ads");
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;

function ensureDirs() {
  fs.mkdirSync(ADS_DIR, { recursive: true });
  fs.mkdirSync(MEDIA_ROOT, { recursive: true });
}

function campaignPath(slug: string) {
  return path.join(ADS_DIR, `${slug}.json`);
}

function mediaDir(slug: string) {
  return path.join(MEDIA_ROOT, slug);
}

function readCampaignFile(filePath: string): AdCampaign | null {
  try {
    const parsed = adCampaignSchema.safeParse(
      JSON.parse(fs.readFileSync(filePath, "utf8")),
    );
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function listAdCampaigns(): AdCampaign[] {
  ensureDirs();
  return fs
    .readdirSync(ADS_DIR)
    .filter((file) => file.endsWith(".json"))
    .flatMap((file) => {
      const campaign = readCampaignFile(path.join(ADS_DIR, file));
      return campaign ? [campaign] : [];
    })
    .sort((a, b) => a.order - b.order);
}

export function getAdCampaign(slug: string): AdCampaign | null {
  const filePath = campaignPath(slug);
  if (!fs.existsSync(filePath)) return null;
  return readCampaignFile(filePath);
}

export function writeAdCampaign(campaign: AdCampaign): AdCampaign {
  ensureDirs();
  const validated = adCampaignSchema.parse(campaign);
  fs.writeFileSync(
    campaignPath(validated.slug),
    `${JSON.stringify(validated, null, 2)}\n`,
    "utf8",
  );
  return validated;
}

function createUniqueSlug(brand: string): string {
  const base = slugify(brand) || "campaign";
  const existing = new Set(listAdCampaigns().map((item) => item.slug));
  if (!existing.has(base)) return base;
  let n = 2;
  while (existing.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export function createAdCampaign(input: {
  brand: string;
  title: string;
  year: number;
}): AdCampaign {
  const campaigns = listAdCampaigns();
  const order =
    campaigns.length === 0
      ? 1
      : Math.max(...campaigns.map((item) => item.order)) + 1;

  const campaign: AdCampaign = {
    slug: createUniqueSlug(input.brand),
    brand: input.brand.trim(),
    title: input.title.trim() || "Ad campaign",
    year: input.year,
    images: [],
    order,
  };

  fs.mkdirSync(mediaDir(campaign.slug), { recursive: true });
  return writeAdCampaign(campaign);
}

export function updateAdCampaign(
  slug: string,
  patch: Partial<Pick<AdCampaign, "brand" | "title" | "year" | "images">>,
): AdCampaign {
  const current = getAdCampaign(slug);
  if (!current) throw new Error("Campaign not found");
  return writeAdCampaign({
    ...current,
    ...patch,
    brand: patch.brand?.trim() || current.brand,
    title: patch.title?.trim() || current.title,
  });
}

export function reorderAdCampaigns(slugs: string[]): AdCampaign[] {
  const updated: AdCampaign[] = [];
  slugs.forEach((slug, index) => {
    const campaign = getAdCampaign(slug);
    if (!campaign) throw new Error(`Campaign not found: ${slug}`);
    updated.push(writeAdCampaign({ ...campaign, order: index + 1 }));
  });
  return updated.sort((a, b) => a.order - b.order);
}

function safeImageName(fileName: string) {
  const base = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, "-");
  if (!IMAGE_EXT.test(base)) {
    throw new Error("Use a jpg, png, webp, gif, or avif image.");
  }
  return base;
}

function uniqueImageName(slug: string, fileName: string) {
  const safe = toWebpName(safeImageName(fileName));
  const dir = mediaDir(slug);
  fs.mkdirSync(dir, { recursive: true });
  const ext = path.extname(safe);
  const stem = safe.slice(0, -ext.length);
  let candidate = safe;
  let n = 2;
  while (fs.existsSync(path.join(dir, candidate))) {
    candidate = `${stem}-${n}${ext}`;
    n += 1;
  }
  return candidate;
}

export async function addAdCampaignImages(
  slug: string,
  files: { name: string; buffer: Buffer }[],
): Promise<AdCampaign> {
  const campaign = getAdCampaign(slug);
  if (!campaign) throw new Error("Campaign not found");

  const added: string[] = [];
  for (const file of files) {
    const name = uniqueImageName(slug, file.name);
    fs.writeFileSync(
      path.join(mediaDir(slug), name),
      await convertToWebp(file.buffer),
    );
    added.push(`/media/ads/${slug}/${name}`);
  }

  return writeAdCampaign({
    ...campaign,
    images: [...campaign.images, ...added],
  });
}

export function deleteAdCampaignImage(
  slug: string,
  imageSrc: string,
): AdCampaign {
  const campaign = getAdCampaign(slug);
  if (!campaign) throw new Error("Campaign not found");

  const prefix = `/media/ads/${slug}/`;
  if (!imageSrc.startsWith(prefix) || imageSrc.includes("..")) {
    throw new Error("Invalid image");
  }

  const fileName = path.basename(imageSrc);
  const filePath = path.join(mediaDir(slug), fileName);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  return writeAdCampaign({
    ...campaign,
    images: campaign.images.filter((src) => src !== imageSrc),
  });
}

export function deleteAdCampaign(slug: string): void {
  const filePath = campaignPath(slug);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  const dir = mediaDir(slug);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
