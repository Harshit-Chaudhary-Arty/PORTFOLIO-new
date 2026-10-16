"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ProjectImageGrid } from "@/components/admin/ProjectImageGrid";
import { getOrderedImages, orderToCoverAndGallery } from "@/lib/admin/image-order";
import { CATEGORIES } from "@/lib/categories";
import type { Project } from "@/lib/schemas/project";

type ProjectEditorProps = {
  project: Project;
  isNew?: boolean;
};

export function ProjectEditor({ project, isNew = false }: ProjectEditorProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: project.title,
    client: project.client,
    year: project.year,
    description: project.description,
    category: project.category,
    type: project.type,
    tags: project.tags.join(", "),
    website: project.website ?? "",
    featured: project.featured,
    order: project.order,
  });
  const [cover, setCover] = useState(project.cover);
  const [gallery, setGallery] = useState(project.gallery);
  const [orderedImages, setOrderedImages] = useState(() =>
    getOrderedImages(project.cover, project.gallery),
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function applyImageOrder(images: string[]) {
    const { cover: nextCover, gallery: nextGallery } = orderToCoverAndGallery(images);
    setOrderedImages(images);
    setCover(nextCover);
    setGallery(nextGallery);
  }

  function syncFromProject(nextCover: string, nextGallery: string[]) {
    applyImageOrder(getOrderedImages(nextCover, nextGallery));
  }

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;

    setUploading(true);
    setMessage("");

    try {
      const newPaths: string[] = [];

      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("slug", project.slug);
        body.append("file", file);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body,
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error ?? "Upload failed");
        }

        const data = await res.json();
        newPaths.push(data.path);
        if (data.project) {
          syncFromProject(data.project.cover, data.project.gallery);
        }
      }

      setMessage(`Uploaded ${newPaths.length} image(s).`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const isVisuals = form.category === "visuals";

  async function handleSave() {
    setSaving(true);
    setMessage("");

    try {
      const { cover: saveCover, gallery: saveGallery } =
        orderToCoverAndGallery(orderedImages);

      const title = form.title.trim();
      const client =
        form.client.trim() || (isVisuals ? title : form.client.trim());

      const payload = {
        title,
        client,
        year: form.year,
        description: form.description,
        category: form.category,
        type: form.type,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        website: form.website,
        featured: form.featured,
        order: form.order,
        // Visuals masonry uses one cover image per tile
        cover: isVisuals ? orderedImages[0] ?? saveCover : saveCover,
        gallery: isVisuals ? [] : saveGallery,
      };

      const url = isNew
        ? "/api/admin/projects"
        : `/api/admin/projects/${project.slug}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Save failed");
      }

      const saved = await res.json();
      syncFromProject(saved.cover, saved.gallery);
      setMessage("Saved successfully.");
      router.push(`/admin/projects/${saved.slug}`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (isNew) return;
    if (!confirm(`Delete "${form.title}"? This cannot be undone.`)) return;

    const res = await fetch(`/api/admin/projects/${project.slug}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      setMessage("Delete failed.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  function handleReorder(images: string[]) {
    applyImageOrder(images);
  }

  async function removeImage(path: string) {
    if (path === "/media/placeholder.svg") return;

    setMessage("");

    try {
      const res = await fetch("/api/admin/images", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: project.slug, path }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Remove failed");
      }

      const data = await res.json();
      syncFromProject(data.project.cover, data.project.gallery);
      setMessage("Image removed from project and deleted from folder.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Remove failed");
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin" className="text-xs text-muted hover:text-foreground">
            ← All projects
          </Link>
          <h1 className="mt-2 text-xl text-foreground">
            {isNew
              ? isVisuals
                ? "New visual"
                : "New project"
              : isVisuals
                ? "Edit visual"
                : "Edit project"}
          </h1>
        </div>
        <Link href="/" className="text-xs text-muted hover:text-foreground">
          View site →
        </Link>
      </div>

      {isVisuals && (
        <p className="rounded-lg border border-border px-4 py-3 text-xs text-muted">
          Visuals appear in a continuous gallery. Upload one image and set the
          caption — it shows on the bottom-left of the tile (auto-contrasting
          text). Use ↑↓ on the project list to control order.
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <label className="block">
          <span className="text-xs text-muted">
            {isVisuals ? "Caption / title" : "Project name"}
          </span>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="mt-1 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-xs text-muted">
            {isVisuals ? "Client (optional)" : "Client"}
          </span>
          <input
            value={form.client}
            onChange={(e) => setForm({ ...form, client: e.target.value })}
            placeholder={isVisuals ? "Defaults to caption" : undefined}
            className="mt-1 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-xs text-muted">Year</span>
          <input
            type="number"
            value={form.year}
            onChange={(e) =>
              setForm({ ...form, year: Number(e.target.value) })
            }
            className="mt-1 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-xs text-muted">Category</span>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="mt-1 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id} className="bg-background text-foreground">
                {cat.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block md:col-span-2">
          <span className="text-xs text-muted">Description (optional)</span>
          <textarea
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            rows={3}
            className="mt-1 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
          />
        </label>

        <label className="block md:col-span-2">
          <span className="text-xs text-muted">Tags (comma separated)</span>
          <input
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            className="mt-1 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
          />
        </label>
      </div>

      <section>
        <h2 className="mb-4 text-sm text-foreground">
          {isVisuals ? "Image" : "Images"}
        </h2>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-10 transition-colors hover:border-muted">
          <span className="text-sm text-muted">
            {uploading
              ? "Uploading…"
              : isVisuals
                ? "Click or drop an image here"
                : "Click or drop images here"}
          </span>
          <span className="mt-1 text-xs text-subtle">PNG, JPG, SVG, WebP</span>
          <input
            type="file"
            accept="image/*"
            multiple={!isVisuals}
            className="hidden"
            disabled={uploading || isNew}
            onChange={(e) => handleUpload(e.target.files)}
          />
        </label>

        {isNew && (
          <p className="mt-2 text-xs text-muted">
            Save first, then upload {isVisuals ? "the image" : "images"}.
          </p>
        )}

        {isVisuals && !isNew && (
          <p className="mt-2 text-xs text-muted">
            First image is the gallery tile. Extra uploads are ignored on save
            for Visuals.
          </p>
        )}

        {orderedImages.length > 0 && (
          <div className="mt-4">
            <ProjectImageGrid
              images={orderedImages}
              onReorder={handleReorder}
              onRemove={removeImage}
            />
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-md bg-foreground px-5 py-2 text-sm text-background disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save project"}
        </button>

        {!isNew && (
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-md border border-border px-5 py-2 text-sm text-muted"
          >
            Delete
          </button>
        )}

        {message && <p className="text-xs text-muted">{message}</p>}
      </div>
    </div>
  );
}
