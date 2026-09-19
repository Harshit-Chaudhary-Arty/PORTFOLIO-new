import { z } from "zod";
import { categoryIds } from "@/lib/categories";

export const projectTypeSchema = z.enum(["graphic-design", "video", "mixed"]);

export const projectSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  type: projectTypeSchema,
  category: z.enum(categoryIds as [string, ...string[]]),
  year: z.number().int().min(2000).max(2100),
  client: z.string().min(1),
  description: z.string().default(""),
  tags: z.array(z.string()).default([]),
  cover: z.string().min(1),
  gallery: z.array(z.string()).default([]),
  video: z.string().optional(),
  featured: z.boolean().default(false),
  order: z.number().int().default(0),
  website: z.string().url().optional(),
});

export type Project = z.infer<typeof projectSchema>;
export type ProjectType = z.infer<typeof projectTypeSchema>;
