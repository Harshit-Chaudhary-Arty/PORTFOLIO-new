"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { ApparelImage } from "@/lib/apparel-image";

type ApparelsAdminPanelProps = {
  initialImages: ApparelImage[];
};

export function ApparelsAdminPanel({ initialImages }: ApparelsAdminPanelProps) {
  const router = useRouter();
  const [images, setImages] = useState(initialImages);
  const [uploading, setUploading] = useState(false);
  const [busyFile, setBusyFile] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function refresh() {
    startTransition(() => router.refresh());
  }

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setMessage("");

    try {
      const body = new FormData();
      for (const file of Array.from(files)) body.append("files", file);

      const res = await fetch("/api/admin/apparels", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");

      setImages((current) => [...current, ...data.images]);
      setMessage(
        data.images.length === 1
          ? "Image added."
          : `${data.images.length} images added.`,
      );
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function commitOrder(nextItems: ApparelImage[], previous: ApparelImage[]) {
    setImages(nextItems);
    setBusyFile(nextItems[0]?.file ?? "reorder");

    try {
      const res = await fetch("/api/admin/apparels", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: nextItems.map((item) => item.file) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Reorder failed");
      setImages(data.images);
      refresh();
    } catch (error) {
      setImages(previous);
      setMessage(error instanceof Error ? error.message : "Reorder failed");
    } finally {
      setBusyFile(null);
    }
  }

  function dropOn(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex) return;
    const previous = images;
    const next = [...images];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    void commitOrder(next, previous);
  }

  async function removeImage(file: string) {
    if (!confirm("Delete this image? This cannot be undone.")) return;
    setBusyFile(file);

    try {
      const res = await fetch(
        `/api/admin/apparels?file=${encodeURIComponent(file)}`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Delete failed");
      setImages((current) => current.filter((item) => item.file !== file));
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    } finally {
      setBusyFile(null);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-xs text-muted hover:text-foreground">
            ← All projects
          </Link>
          <h1 className="mt-2 text-2xl text-foreground">Edit apparels</h1>
          <p className="mt-1 text-xs text-muted">
            Drag the boxes to reorder. Files also live in{" "}
            <span className="text-foreground">public/media/apparels</span>.
          </p>
        </div>
        <Link href="/" className="text-xs text-muted hover:text-foreground">
          View site →
        </Link>
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-12 transition-colors hover:border-muted">
        <span className="text-sm text-foreground">
          {uploading ? "Uploading…" : "Drop images or click to upload"}
        </span>
        <span className="mt-1 text-xs text-subtle">JPG, PNG, WebP, GIF</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          multiple
          className="sr-only"
          disabled={uploading}
          onChange={(event) => {
            void handleUpload(event.target.files);
            event.target.value = "";
          }}
        />
      </label>

      {message && <p className="text-xs text-muted">{message}</p>}

      {images.length === 0 ? (
        <p className="text-sm text-muted">No images yet. Upload above.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {images.map((image, index) => {
            const dragging = dragIndex === index;
            const over = overIndex === index && dragIndex !== index;

            return (
              <li
                key={image.file}
                draggable={busyFile === null && !uploading}
                onDragStart={() => setDragIndex(index)}
                onDragEnd={() => {
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                  setOverIndex(index);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  dropOn(index);
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                className={`group relative aspect-square cursor-grab overflow-hidden rounded-[2px] border bg-surface active:cursor-grabbing ${
                  over ? "border-foreground" : "border-border"
                } ${dragging ? "opacity-40" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.src}
                  alt=""
                  draggable={false}
                  title={image.file}
                  className="h-full w-full object-contain"
                />
                <button
                  type="button"
                  disabled={busyFile !== null || isPending}
                  onClick={() => void removeImage(image.file)}
                  className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-sm text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-40"
                  aria-label={`Delete ${image.file}`}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
