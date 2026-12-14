import { z } from "zod";
import { TECH_TABS, type TechTabId } from "@/lib/sections";

const techTabIds = TECH_TABS.map((tab) => tab.id) as [
  TechTabId,
  ...TechTabId[],
];

export const techItemSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().default(""),
  image: z.string().default(""),
  tab: z.enum(techTabIds),
  order: z.number().int().default(0),
});

export type TechItem = z.infer<typeof techItemSchema>;
