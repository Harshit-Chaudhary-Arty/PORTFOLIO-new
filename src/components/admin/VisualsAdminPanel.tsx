"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import type { Project } from "@/lib/schemas/project";

type VisualsAdminPanelProps = {
  initialVisuals: Project[];
};

function moveItem<T>(items: T[], index: number, direction: "up" | "down"): T[] {
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function VisualsAdminPanel({ initialVisuals }: VisualsAdminPanelProps) {
  const router = useRouter();
  const [visuals, setVisuals] = useState(initialVisuals);
  const [year, setYear] = useState(new Date().getFullYear());
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const sorted = useMemo(
    () => [...visuals].sort((a, b) => a.order - b.order),
    [visuals],
  );

  function refresh() {
    startTransition(() => router.refresh());
  }

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;

    setUploading(true);
    setMessage("");

    try {
      const body = new FormData();
      body.append("year", String(year));
      if (caption.trim() && files.length === 1) {
        body.append("caption", caption.trim());
      }
      for (const file of Array.from(files)) {
        body.append("files", file);
      }

      const res = await fetch("/api/admin/visuals", {
        method: "POST",
        body,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Upload failed");
      }

      const data = await res.json();
      setVisuals((current) => [...current, ...data.projects]);
      setCaption("");
      setMessage(
        data.projects.length === 1
          ? "Visual added."
          : `${data.projects.length} visuals added.`,
      );
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function saveMeta(slug: string, nextCaption: string, nextYear: number) {
    setBusySlug(slug);
    setMessage("");

    try {
      const res = await fetch("/api/admin/visuals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          caption: nextCaption,
          year: nextYear,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Save failed");
      }

      const updated = await res.json();
      setVisuals((current) =>
        current.map((item) => (item.slug === slug ? updated : item)),
      );
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    } finally {
      setBusySlug(null);
    }
  }

  async function reorder(fromIndex: number, direction: "up" | "down") {
    const nextItems = moveItem(sorted, fromIndex, direction);
    if (nextItems === sorted) return;

    const slug = sorted[fromIndex].slug;
    setBusySlug(slug);

    const orderBySlug = new Map(
      nextItems.map((item, index) => [item.slug, index + 1]),
    );
    setVisuals((current) =>
      current.map((item) =>
        orderBySlug.has(item.slug)
          ? { ...item, order: orderBySlug.get(item.slug)! }
          : item,
      ),
    );

    try {
      const res = await fetch("/api/admin/visuals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slugs: nextItems.map((item) => item.slug),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Reorder failed");
      }

      refresh();
    } catch (error) {
      setVisuals(initialVisuals);
      setMessage(error instanceof Error ? error.message : "Reorder failed");
    } finally {
      setBusySlug(null);
    }
  }

  async function removeVisual(slug: string, title: string) {
    if (!confirm(`Delete “${title}”? This cannot be undone.`)) return;

    setBusySlug(slug);
    try {
      const res = await fetch(`/api/admin/projects/${slug}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      setVisuals((current) => current.filter((item) => item.slug !== slug));
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    } finally {
      setBusySlug(null);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-xs text-muted hover:text-foreground">
            ← All projects
          </Link>
          <h1 className="mt-2 text-2xl text-foreground">Edit visuals</h1>
          <p className="mt-1 text-xs text-muted">
            Drop many images at once. Caption shows on the bottom-left of each
            tile.
          </p>
        </div>
        <Link href="/" className="text-xs text-muted hover:text-foreground">
          View site →
        </Link>
      </div>

      <section className="rounded-xl border border-border p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_120px]">
          <label className="block">
            <span className="text-xs text-muted">
              Caption (optional — used when uploading a single image)
            </span>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Character Design"
              className="mt-1 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs text-muted">Year</span>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="mt-1 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </label>
        </div>

        <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-12 transition-colors hover:border-muted">
          <span className="text-sm text-muted">
            {uploading ? "Uploading…" : "Click or drop images here"}
          </span>
          <span className="mt-1 text-xs text-subtle">
            Multiple files OK · PNG, JPG, SVG, WebP
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              void handleUpload(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-sm text-foreground">
            Gallery · {sorted.length}{" "}
            {sorted.length === 1 ? "image" : "images"}
          </h2>
          <p className="text-xs text-muted">↑↓ reorder · edit caption inline</p>
        </div>

        {sorted.length === 0 ? (
          <p className="text-sm text-muted">No visuals yet. Upload above.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {sorted.map((visual, index) => {
              const busy = busySlug === visual.slug || uploading || isPending;

              return (
                <article
                  key={visual.slug}
                  className="overflow-hidden rounded-xl border border-border bg-surface"
                >
                  <div className="relative aspect-[4/5] bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={visual.cover}
                      alt={visual.title}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => removeVisual(visual.slug, visual.title)}
                      className="absolute top-2 left-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-sm text-white hover:bg-black disabled:opacity-40"
                      aria-label={`Delete ${visual.title}`}
                    >
                      ×
                    </button>
                  </div>

                  <div className="space-y-2 p-2.5">
                    <input
                      defaultValue={visual.title}
                      key={`${visual.slug}-${visual.title}`}
                      disabled={busy}
                      onBlur={(e) => {
                        const next = e.target.value.trim();
                        if (!next || next === visual.title) return;
                        void saveMeta(visual.slug, next, visual.year);
                      }}
                      className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-subtle"
                      placeholder="Caption"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="number"
                        defaultValue={visual.year}
                        key={`${visual.slug}-year-${visual.year}`}
                        disabled={busy}
                        onBlur={(e) => {
                          const next = Number(e.target.value);
                          if (!Number.isFinite(next) || next === visual.year) {
                            return;
                          }
                          void saveMeta(visual.slug, visual.title, next);
                        }}
                        className="w-20 bg-transparent text-xs text-muted outline-none"
                      />
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={index === 0 || busy}
                          onClick={() => void reorder(index, "up")}
                          className="flex h-7 w-7 items-center justify-center text-sm text-muted hover:text-foreground disabled:opacity-25"
                          aria-label="Move up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={index === sorted.length - 1 || busy}
                          onClick={() => void reorder(index, "down")}
                          className="flex h-7 w-7 items-center justify-center text-sm text-muted hover:text-foreground disabled:opacity-25"
                          aria-label="Move down"
                        >
                          ↓
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {message && <p className="text-xs text-muted">{message}</p>}
    </div>
  );
}
