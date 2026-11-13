import { NextResponse } from "next/server";
import { z } from "zod";
import { assertDevAdmin } from "@/lib/admin/dev-only";
import {
  addAdCampaignImages,
  createAdCampaign,
  deleteAdCampaign,
  deleteAdCampaignImage,
  listAdCampaigns,
  reorderAdCampaigns,
  updateAdCampaign,
} from "@/lib/ads";

export const runtime = "nodejs";

export async function GET() {
  try {
    assertDevAdmin();
    return NextResponse.json(listAdCampaigns());
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Forbidden" },
      { status: 403 },
    );
  }
}

const createSchema = z.object({
  brand: z.string().min(1),
  title: z.string().min(1).optional(),
  year: z.number().int().min(2000).max(2100),
});

const updateSchema = z.object({
  slug: z.string().min(1),
  brand: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  year: z.number().int().min(2000).max(2100).optional(),
  images: z.array(z.string().min(1)).optional(),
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
      if (!slug) {
        return NextResponse.json({ error: "Missing campaign" }, { status: 400 });
      }

      const files = formData
        .getAll("files")
        .filter((file) => file instanceof File) as File[];

      if (files.length === 0) {
        return NextResponse.json({ error: "No images uploaded" }, { status: 400 });
      }

      const campaign = await (async () => {
        const payloads = [];
        for (const file of files) {
          payloads.push({
            name: file.name,
            buffer: Buffer.from(await file.arrayBuffer()),
          });
        }
        return addAdCampaignImages(slug, payloads);
      })();

      return NextResponse.json({ campaign }, { status: 201 });
    }

    const body = createSchema.parse(await request.json());
    const campaign = createAdCampaign({
      brand: body.brand,
      title: body.title ?? "Ad campaign",
      year: body.year,
    });
    return NextResponse.json({ campaign }, { status: 201 });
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
      return NextResponse.json({ campaigns: reorderAdCampaigns(slugs) });
    }

    const patch = updateSchema.parse(body);
    const { slug, ...rest } = patch;
    const campaign = updateAdCampaign(slug, rest);
    return NextResponse.json({ campaign });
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
      const campaign = deleteAdCampaignImage(slug, image);
      return NextResponse.json({ campaign });
    }

    deleteAdCampaign(slug);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
