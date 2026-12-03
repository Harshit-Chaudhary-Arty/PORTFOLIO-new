import { NextResponse } from "next/server";
import { assertDevAdmin } from "@/lib/admin/dev-only";
import {
  getProjectFromDisk,
  saveUploadedImage,
  writeProjectToDisk,
} from "@/lib/admin/projects-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertDevAdmin();
    const formData = await request.formData();
    const slug = formData.get("slug");
    const file = formData.get("file");

    if (typeof slug !== "string" || !slug) {
      return NextResponse.json({ error: "Missing project slug" }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    const project = getProjectFromDisk(slug);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const publicPath = await saveUploadedImage(slug, file.name, buffer);

    const gallery = project.gallery.includes(publicPath)
      ? project.gallery
      : [...project.gallery, publicPath];

    const cover =
      !project.cover || project.cover === "/media/placeholder.svg"
        ? publicPath
        : project.cover;

    const updated = { ...project, cover, gallery };
    writeProjectToDisk(updated);

    return NextResponse.json({ path: publicPath, project: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
