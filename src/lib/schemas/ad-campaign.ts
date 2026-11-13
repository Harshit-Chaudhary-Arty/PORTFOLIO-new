import { z } from "zod";

export const adCampaignSchema = z.object({
  slug: z.string().min(1),
  brand: z.string().min(1),
  title: z.string().min(1),
  year: z.number().int().min(2000).max(2100),
  images: z.array(z.string().min(1)).default([]),
  order: z.number().int().default(0),
});

export type AdCampaign = z.infer<typeof adCampaignSchema>;
