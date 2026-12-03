import { NextResponse } from "next/server";
import { z } from "zod";
import { assertDevAdmin } from "@/lib/admin/dev-only";
import {
  createVisualProject,
  listVisualsFromDisk,
  reorderProjectsInCategory,
  updateVisualMeta,
} from "@/lib/admin/projects-store";

export const runtime = "nodejs";

function captionFromFileName(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function GET() {
  try {
    assertDevAdmin();
    return NextResponse.json(listVisualsFromDisk());
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Forbidden" },
      { status: 403 },
    );
  }
}

/** Create one or more visuals: multipart with files + optional captions/year. */
export async function POST(request: Request) {
  try {
    assertDevAdmin();
    const formData = await request.formData();
    const yearRaw = formData.get("year");
    const year =
      typeof yearRaw === "string" && yearRaw
        ? Number(yearRaw)
        : new Date().getFullYear();

    if (!Number.isFinite(year) || year < 2000 || year > 2100) {
      return NextResponse.json({ error: "Invalid year" }, { status: 400 });
    }

    const files = formData.getAll("files").filter((f) => f instanceof File) as File[];
    const single = formData.get("file");
    if (single instanceof File) files.push(single);

    if (files.length === 0) {
      return NextResponse.json({ error: "No images uploaded" }, { status: 400 });
    }

    const captionField = formData.get("caption");
    const sharedCaption =
      typeof captionField === "string" ? captionField.trim() : "";

    const created = [];
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const caption =
        files.length === 1 && sharedCaption
          ? sharedCaption
          : captionFromFileName(file.name) || sharedCaption || "Untitled visual";

      created.push(
        await createVisualProject({
          caption,
          year,
          fileName: file.name,
          buffer,
        }),
      );
    }

    return NextResponse.json({ projects: created }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

const patchSchema = z.object({
  slug: z.string().min(1),
  caption: z.string().min(1).optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
});

const reorderSchema = z.object({
  slugs: z.array(z.string().min(1)).min(1),
});

export async function PUT(request: Request) {
  try {
    assertDevAdmin();
    const body = await request.json();

    if (Array.isArray(body.slugs)) {
      const { slugs } = reorderSchema.parse(body);
      const projects = reorderProjectsInCategory("visuals", slugs);
      return NextResponse.json({ projects });
    }

    const input = patchSchema.parse(body);
    const project = updateVisualMeta(input.slug, {
      caption: input.caption,
      year: input.year,
    });
    return NextResponse.json(project);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
