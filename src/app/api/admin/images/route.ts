import { NextResponse } from "next/server";
import { assertDevAdmin } from "@/lib/admin/dev-only";
import { removeImageFromProject } from "@/lib/admin/projects-store";

export const runtime = "nodejs";

export async function DELETE(request: Request) {
  try {
    assertDevAdmin();
    const body = await request.json();
    const slug = body.slug;
    const imagePath = body.path;

    if (typeof slug !== "string" || typeof imagePath !== "string") {
      return NextResponse.json({ error: "Missing slug or path" }, { status: 400 });
    }

    const project = removeImageFromProject(slug, imagePath);
    return NextResponse.json({ project });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
