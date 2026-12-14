import { NextResponse } from "next/server";
import { z } from "zod";
import { assertDevAdmin } from "@/lib/admin/dev-only";
import { TECH_TABS, type TechTabId } from "@/lib/sections";
import {
  clearTechItemImage,
  createTechItem,
  deleteTechItem,
  listTechItems,
  reorderTechItems,
  setTechItemImage,
  updateTechItem,
} from "@/lib/tech";

export const runtime = "nodejs";

const techTabIds = TECH_TABS.map((tab) => tab.id) as [
  TechTabId,
  ...TechTabId[],
];

export async function GET() {
  try {
    assertDevAdmin();
    return NextResponse.json(listTechItems());
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Forbidden" },
      { status: 403 },
    );
  }
}

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  tab: z.enum(techTabIds),
});

const updateSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  tab: z.enum(techTabIds).optional(),
});

const reorderSchema = z.object({
  tab: z.enum(techTabIds),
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

      const item = await setTechItemImage(slug, {
        name: file.name,
        buffer: Buffer.from(await file.arrayBuffer()),
      });

      return NextResponse.json({ item }, { status: 201 });
    }

    const body = createSchema.parse(await request.json());
    const item = createTechItem({
      title: body.title,
      description: body.description,
      tab: body.tab,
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
      const { tab, slugs } = reorderSchema.parse(body);
      return NextResponse.json({ items: reorderTechItems(tab, slugs) });
    }

    const patch = updateSchema.parse(body);
    const { slug, ...rest } = patch;
    const item = updateTechItem(slug, rest);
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
    const image = searchParams.get("image");

    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    if (image) {
      const item = clearTechItemImage(slug);
      return NextResponse.json({ item });
    }

    deleteTechItem(slug);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
