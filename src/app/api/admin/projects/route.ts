import { NextResponse } from "next/server";
import { assertDevAdmin } from "@/lib/admin/dev-only";
import {
  createUniqueSlug,
  getNextProjectOrder,
  listProjectsFromDisk,
  writeProjectToDisk,
} from "@/lib/admin/projects-store";
import { projectInputSchema } from "@/lib/schemas/project-input";
import { projectSchema } from "@/lib/schemas/project";

export const runtime = "nodejs";

export async function GET() {
  try {
    assertDevAdmin();
    return NextResponse.json(listProjectsFromDisk());
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Forbidden" },
      { status: 403 },
    );
  }
}

export async function POST(request: Request) {
  try {
    assertDevAdmin();
    const body = await request.json();
    const input = projectInputSchema.parse(body);
    const slug = input.slug ?? createUniqueSlug(input.title);

    const project = projectSchema.parse({
      ...input,
      slug,
      cover: input.cover || "/media/placeholder.svg",
      order: input.order || getNextProjectOrder(input.category),
      website: input.website || undefined,
    });

    writeProjectToDisk(project);
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
