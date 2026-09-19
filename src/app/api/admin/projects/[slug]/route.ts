import { NextResponse } from "next/server";
import { assertDevAdmin } from "@/lib/admin/dev-only";
import {
  deleteProjectFromDisk,
  getProjectFromDisk,
  syncProjectMedia,
  writeProjectToDisk,
} from "@/lib/admin/projects-store";
import { projectInputSchema } from "@/lib/schemas/project-input";
import { projectSchema } from "@/lib/schemas/project";

export const runtime = "nodejs";

type RouteParams = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    assertDevAdmin();
    const { slug } = await params;
    const project = getProjectFromDisk(slug);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }
    return NextResponse.json(project);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Forbidden" },
      { status: 403 },
    );
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    assertDevAdmin();
    const { slug } = await params;
    const existing = getProjectFromDisk(slug);
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const body = await request.json();
    const input = projectInputSchema.parse(body);

    const project = projectSchema.parse({
      ...existing,
      ...input,
      slug: existing.slug,
      cover: input.cover || existing.cover || "/media/placeholder.svg",
      website: input.website || undefined,
    });

    writeProjectToDisk(project);
    syncProjectMedia(slug, project);
    return NextResponse.json(project);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    assertDevAdmin();
    const { slug } = await params;
    const existing = getProjectFromDisk(slug);
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }
    deleteProjectFromDisk(slug);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Forbidden" },
      { status: 403 },
    );
  }
}
