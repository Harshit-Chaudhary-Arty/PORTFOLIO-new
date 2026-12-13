"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import type { TechStackItem } from "@/lib/schemas/tech-stack";

type TechStackAdminPanelProps = {
  initialItems: TechStackItem[];
};

function moveItem<T>(items: T[], index: number, direction: "up" | "down"): T[] {
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function TechStackAdminPanel({ initialItems }: TechStackAdminPanelProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [createFile, setCreateFile] = useState<File | null>(null);
  const [creating, setCreating] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const sorted = useMemo(
    () => [...items].sort((a, b) => a.order - b.order),
    [items],
  );

  function refresh() {
    startTransition(() => router.refresh());
  }

  function replaceItem(next: TechStackItem) {
    setItems((current) =>
      current.map((item) => (item.slug === next.slug ? next : item)),
    );
  }

  async function createItem() {
    if (!title.trim()) {
      setMessage("Title is required.");
      return;
    }

    setCreating(true);
    setMessage("");

    try {
      const res = await fetch("/api/admin/tech-stack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          subtitle: subtitle.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Create failed");

      let item = data.item as TechStackItem;

      if (createFile) {
        const body = new FormData();
        body.append("slug", item.slug);
        body.append("file", createFile);
        const uploadRes = await fetch("/api/admin/tech-stack", {
          method: "POST",
          body,
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error ?? "Created, but image upload failed");
        }
        item = uploadData.item;
      }

      setItems((current) => [...current, item]);
      setTitle("");
      setSubtitle("");
      setCreateFile(null);
      setMessage("Item added.");
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  async function saveMeta(item: TechStackItem) {
    setBusyKey(item.slug);
    setMessage("");

    try {
      const res = await fetch("/api/admin/tech-stack", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: item.slug,
          title: item.title,
          subtitle: item.subtitle,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      replaceItem(data.item);
      setMessage("Saved.");
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function reorderItems(fromIndex: number, direction: "up" | "down") {
    const nextItems = moveItem(sorted, fromIndex, direction);
    if (nextItems === sorted) return;

    setBusyKey(sorted[fromIndex].slug);
    setItems(nextItems.map((item, index) => ({ ...item, order: index + 1 })));

    try {
      const res = await fetch("/api/admin/tech-stack", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slugs: nextItems.map((item) => item.slug) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Reorder failed");
      setItems(data.items);
      refresh();
    } catch (error) {
      setItems(initialItems);
      setMessage(error instanceof Error ? error.message : "Reorder failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function uploadImage(slug: string, file: File | null) {
    if (!file) return;
    setBusyKey(`${slug}:upload`);
    setMessage("");

    try {
      const body = new FormData();
      body.append("slug", slug);
      body.append("file", file);
      const res = await fetch("/api/admin/tech-stack", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      replaceItem(data.item);
      setMessage("Image updated.");
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function removeItem(slug: string) {
    if (!confirm("Delete this tech stack item?")) return;
    setBusyKey(slug);
    try {
      const res = await fetch(
        `/api/admin/tech-stack?slug=${encodeURIComponent(slug)}`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Delete failed");
      setItems((current) => current.filter((item) => item.slug !== slug));
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-xs text-muted hover:text-foreground">
            ← All projects
          </Link>
          <h1 className="mt-2 text-2xl text-foreground">Edit tech stack</h1>
          <p className="mt-1 text-xs text-muted">
            Title, subtitle, and one image per item. Changes write to{" "}
            <code className="text-foreground">content/tech-stack</code>.
          </p>
        </div>
        <Link href="/tech" className="text-xs text-muted hover:text-foreground">
          View site →
        </Link>
      </div>

      <section className="rounded-xl border border-border p-5">
        <h2 className="text-sm text-foreground">Add item</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-xs text-muted">
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Docker swarm"
              className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </label>
          <label className="block text-xs text-muted">
            Subtitle
            <input
              value={subtitle}
              onChange={(event) => setSubtitle(event.target.value)}
              placeholder="Short description"
              className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </label>
        </div>
        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 py-6 transition-colors hover:border-muted">
          <span className="text-sm text-foreground">
            {createFile ? createFile.name : "Optional image · click to choose"}
          </span>
          <span className="mt-1 text-xs text-subtle">JPG, PNG, WebP, GIF</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            className="sr-only"
            onChange={(event) => {
              setCreateFile(event.target.files?.[0] ?? null);
              event.target.value = "";
            }}
          />
        </label>
        <button
          type="button"
          disabled={creating}
          onClick={() => void createItem()}
          className="mt-5 rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
        >
          {creating ? "Adding…" : "+ Add item"}
        </button>
      </section>

      {message && <p className="text-xs text-muted">{message}</p>}

      {sorted.length === 0 ? (
        <p className="text-sm text-muted">No items yet. Add one above.</p>
      ) : (
        <ul className="space-y-6">
          {sorted.map((item, index) => {
            const busy = busyKey !== null || isPending;

            return (
              <li
                key={item.slug}
                className="rounded-xl border border-border p-5"
              >
                <div className="flex flex-wrap items-start gap-5">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[2px] bg-surface">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-subtle">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
                    <label className="block text-xs text-muted">
                      Title
                      <input
                        value={item.title}
                        onChange={(event) =>
                          setItems((current) =>
                            current.map((entry) =>
                              entry.slug === item.slug
                                ? { ...entry, title: event.target.value }
                                : entry,
                            ),
                          )
                        }
                        className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs text-muted">
                      Subtitle
                      <input
                        value={item.subtitle}
                        onChange={(event) =>
                          setItems((current) =>
                            current.map((entry) =>
                              entry.slug === item.slug
                                ? { ...entry, subtitle: event.target.value }
                                : entry,
                            ),
                          )
                        }
                        className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </label>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={busy || index === 0}
                    onClick={() => void reorderItems(index, "up")}
                    className="text-xs text-muted hover:text-foreground disabled:opacity-30"
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    disabled={busy || index === sorted.length - 1}
                    onClick={() => void reorderItems(index, "down")}
                    className="text-xs text-muted hover:text-foreground disabled:opacity-30"
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void saveMeta(item)}
                    className="text-xs text-foreground underline underline-offset-4 disabled:opacity-40"
                  >
                    Save
                  </button>
                  <label className="cursor-pointer text-xs text-muted hover:text-foreground">
                    {busyKey === `${item.slug}:upload`
                      ? "Uploading…"
                      : "Replace image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                      className="sr-only"
                      disabled={busy}
                      onChange={(event) => {
                        void uploadImage(
                          item.slug,
                          event.target.files?.[0] ?? null,
                        );
                        event.target.value = "";
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void removeItem(item.slug)}
                    className="text-xs text-muted hover:text-foreground disabled:opacity-40"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
