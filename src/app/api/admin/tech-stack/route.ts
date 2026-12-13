import { NextResponse } from "next/server";
import { z } from "zod";
import { assertDevAdmin } from "@/lib/admin/dev-only";
import {
  createTechStackItem,
  deleteTechStackItem,
  listTechStackItems,
  reorderTechStackItems,
  setTechStackImage,
  updateTechStackItem,
} from "@/lib/tech-stack";

export const runtime = "nodejs";

export async function GET() {
  try {
    assertDevAdmin();
    return NextResponse.json(listTechStackItems());
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Forbidden" },
      { status: 403 },
    );
  }
}

const createSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().optional(),
});

const updateSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1).optional(),
  subtitle: z.string().optional(),
  image: z.string().optional(),
});

const reorderSchema = z.object({
  slugs: z.array(z.string().min(1)).min(1),
});

export async function POST(request: Request) {
  try {
    assertDevAdmin();
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const slug = String(formData.get("slug") ?? "");
      const file = formData.get("file");

      if (!slug) {
        return NextResponse.json({ error: "Missing item" }, { status: 400 });
      }
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "No image uploaded" }, { status: 400 });
      }

      const item = await setTechStackImage(slug, {
        name: file.name,
        buffer: Buffer.from(await file.arrayBuffer()),
      });
      return NextResponse.json({ item }, { status: 201 });
    }

    const body = createSchema.parse(await request.json());
    const item = createTechStackItem({
      title: body.title,
      subtitle: body.subtitle ?? "",
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Request failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  try {
    assertDevAdmin();
    const body = await request.json();

    if ("slugs" in body) {
      const { slugs } = reorderSchema.parse(body);
      return NextResponse.json({ items: reorderTechStackItems(slugs) });
    }

    const patch = updateSchema.parse(body);
    const { slug, ...rest } = patch;
    const item = updateTechStackItem(slug, rest);
    return NextResponse.json({ item });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    assertDevAdmin();
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    deleteTechStackItem(slug);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
