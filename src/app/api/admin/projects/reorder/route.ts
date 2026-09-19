import { NextResponse } from "next/server";
import { z } from "zod";
import { assertDevAdmin } from "@/lib/admin/dev-only";
import { reorderProjectsInCategory } from "@/lib/admin/projects-store";
import { categoryIds } from "@/lib/categories";

export const runtime = "nodejs";

const reorderSchema = z.object({
  category: z.enum(categoryIds as [string, ...string[]]),
  slugs: z.array(z.string().min(1)).min(1),
});

export async function PUT(request: Request) {
  try {
    assertDevAdmin();
    const body = reorderSchema.parse(await request.json());
    const projects = reorderProjectsInCategory(body.category, body.slugs);
    return NextResponse.json({ projects });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Reorder failed";
    const status = message === "Admin is only available in development" ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
