import { z } from "zod";
import { categoryIds } from "@/lib/categories";

export const projectInputSchema = z.object({
  slug: z.string().min(1).optional(),
  title: z.string().min(1),
  type: z.enum(["graphic-design", "video", "mixed"]).default("graphic-design"),
  category: z.enum(categoryIds as [string, ...string[]]),
  year: z.coerce.number().int().min(2000).max(2100),
  client: z.string().min(1),
  description: z.string().default(""),
  tags: z.array(z.string()).default([]),
  cover: z.string().default(""),
  gallery: z.array(z.string()).default([]),
  video: z.string().optional(),
  featured: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
  website: z.string().url().optional().or(z.literal("")),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;
