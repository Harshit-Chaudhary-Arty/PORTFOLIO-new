import { NextResponse } from "next/server";
import { z } from "zod";
import { assertDevAdmin } from "@/lib/admin/dev-only";
import {
  addApparelImage,
  deleteApparelImage,
  listApparelImages,
  reorderApparelImages,
} from "@/lib/apparels";

export const runtime = "nodejs";

export async function GET() {
  try {
    assertDevAdmin();
    return NextResponse.json(listApparelImages());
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
    const formData = await request.formData();
    const files = formData
      .getAll("files")
      .filter((file) => file instanceof File) as File[];

    if (files.length === 0) {
      return NextResponse.json({ error: "No images uploaded" }, { status: 400 });
    }

    const created = [];
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      created.push(await addApparelImage(file.name, buffer));
    }

    return NextResponse.json({ images: created }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

const reorderSchema = z.object({
  files: z.array(z.string().min(1)).min(1),
});

export async function PUT(request: Request) {
  try {
    assertDevAdmin();
    const { files } = reorderSchema.parse(await request.json());
    return NextResponse.json({ images: reorderApparelImages(files) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Reorder failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    assertDevAdmin();
    const { searchParams } = new URL(request.url);
    const file = searchParams.get("file");
    if (!file) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }
    deleteApparelImage(file);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
