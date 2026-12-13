import { z } from "zod";

export const techStackItemSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().default(""),
  image: z.string().default(""),
  order: z.number().int().default(0),
});

export type TechStackItem = z.infer<typeof techStackItemSchema>;
