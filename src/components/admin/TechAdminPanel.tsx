"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import type { TechItem } from "@/lib/schemas/tech-item";
import { TECH_TABS, type TechTabId } from "@/lib/sections";

type TechAdminPanelProps = {
  initialItems: TechItem[];
};

function moveItem<T>(items: T[], index: number, direction: "up" | "down"): T[] {
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function TechAdminPanel({ initialItems }: TechAdminPanelProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tab, setTab] = useState<TechTabId>("tech-stack");
  const [creating, setCreating] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const sorted = useMemo(
    () => [...items].sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)),
    [items],
  );

  function refresh() {
    startTransition(() => router.refresh());
  }

  function replaceItem(next: TechItem) {
    setItems((current) =>
      current.map((item) => (item.slug === next.slug ? next : item)),
    );
  }

  function patchItem(slug: string, patch: Partial<TechItem>) {
    setItems((current) =>
      current.map((item) => (item.slug === slug ? { ...item, ...patch } : item)),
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
      const res = await fetch("/api/admin/tech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          tab,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Create failed");

      setItems((current) => [...current, data.item]);
      setTitle("");
      setDescription("");
      setMessage("Card created. Upload an image below.");
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  async function saveMeta(item: TechItem) {
    setBusyKey(item.slug);
    setMessage("");

    try {
      const res = await fetch("/api/admin/tech", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: item.slug,
          title: item.title,
          description: item.description,
          tab: item.tab,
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

  async function reorder(tabId: TechTabId, fromIndex: number, direction: "up" | "down") {
    const group = sorted.filter((item) => item.tab === tabId);
    const nextGroup = moveItem(group, fromIndex, direction);
    if (nextGroup === group) return;

    setBusyKey(group[fromIndex].slug);
    setItems((current) =>
      current.map((item) => {
        const index = nextGroup.findIndex((entry) => entry.slug === item.slug);
        return index === -1 ? item : { ...item, order: index + 1 };
      }),
    );

    try {
      const res = await fetch("/api/admin/tech", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tab: tabId,
          slugs: nextGroup.map((item) => item.slug),
        }),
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

  async function uploadImage(slug: string, file: File | undefined) {
    if (!file) return;
    setBusyKey(`${slug}:upload`);
    setMessage("");

    try {
      const body = new FormData();
      body.append("slug", slug);
      body.append("file", file);

      const res = await fetch("/api/admin/tech", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      replaceItem(data.item);
      setMessage("Image added.");
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function removeImage(slug: string) {
    if (!confirm("Remove this image?")) return;
    setBusyKey(`${slug}:image`);
    try {
      const res = await fetch(
        `/api/admin/tech?slug=${encodeURIComponent(slug)}&image=1`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Remove failed");
      replaceItem(data.item);
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Remove failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function removeItem(slug: string) {
    if (!confirm("Delete this card and its image?")) return;
    setBusyKey(slug);
    try {
      const res = await fetch(
        `/api/admin/tech?slug=${encodeURIComponent(slug)}`,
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
          <h1 className="mt-2 text-2xl text-foreground">Edit tech</h1>
          <p className="mt-1 max-w-xl text-xs text-muted">
            Cards for Tech stack, Projects, and Experiments. Each one is a title,
            an image, and a short note.
          </p>
        </div>
        <Link href="/tech" className="text-xs text-muted hover:text-foreground">
          View tech →
        </Link>
      </div>

      <section className="rounded-xl border border-border p-5">
        <h2 className="text-sm text-foreground">New card</h2>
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
            Tab
            <select
              value={tab}
              onChange={(event) => setTab(event.target.value as TechTabId)}
              className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
            >
              {TECH_TABS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-muted sm:col-span-2">
            Note
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={2}
              placeholder="Short description shown under the image"
              className="mt-1.5 w-full resize-y border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </label>
        </div>
        <button
          type="button"
          disabled={creating}
          onClick={() => void createItem()}
          className="mt-5 rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
        >
          {creating ? "Creating…" : "+ Add card"}
        </button>
      </section>

      {message && <p className="text-xs text-muted">{message}</p>}

      {TECH_TABS.map((section) => {
        const group = sorted.filter((item) => item.tab === section.id);

        return (
          <section key={section.id} className="space-y-4">
            <h2 className="text-sm text-foreground">{section.label}</h2>
            {group.length === 0 ? (
              <p className="text-xs text-muted">No cards in {section.label} yet.</p>
            ) : (
              <ul className="space-y-6">
                {group.map((item, index) => {
                  const busy = busyKey !== null || isPending;

                  return (
                    <li
                      key={item.slug}
                      className="rounded-xl border border-border p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
                          <label className="block text-xs text-muted">
                            Title
                            <input
                              value={item.title}
                              onChange={(event) =>
                                patchItem(item.slug, { title: event.target.value })
                              }
                              className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
                            />
                          </label>
                          <label className="block text-xs text-muted">
                            Tab
                            <select
                              value={item.tab}
                              onChange={(event) =>
                                void saveMeta({
                                  ...item,
                                  tab: event.target.value as TechTabId,
                                })
                              }
                              className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
                            >
                              {TECH_TABS.map((option) => (
                                <option key={option.id} value={option.id}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="block text-xs text-muted sm:col-span-2">
                            Note
                            <textarea
                              value={item.description}
                              onChange={(event) =>
                                patchItem(item.slug, {
                                  description: event.target.value,
                                })
                              }
                              rows={2}
                              className="mt-1.5 w-full resize-y border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
                            />
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busy || index === 0}
                            onClick={() => void reorder(section.id, index, "up")}
                            className="text-xs text-muted hover:text-foreground disabled:opacity-30"
                          >
                            Up
                          </button>
                          <button
                            type="button"
                            disabled={busy || index === group.length - 1}
                            onClick={() => void reorder(section.id, index, "down")}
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
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void removeItem(item.slug)}
                            className="text-xs text-muted hover:text-foreground disabled:opacity-40"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-start gap-4">
                        <div className="relative aspect-[4/3] w-40 overflow-hidden rounded-[2px] bg-[#6b6b6b]">
                          {item.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="cursor-pointer text-xs text-foreground underline underline-offset-4">
                            {busyKey === `${item.slug}:upload`
                              ? "Uploading…"
                              : item.image
                                ? "Replace image"
                                : "Upload image"}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                              className="sr-only"
                              disabled={busy}
                              onChange={(event) => {
                                void uploadImage(item.slug, event.target.files?.[0]);
                                event.target.value = "";
                              }}
                            />
                          </label>
                          {item.image ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void removeImage(item.slug)}
                              className="text-left text-xs text-muted hover:text-foreground disabled:opacity-40"
                            >
                              Remove image
                            </button>
                          ) : (
                            <p className="text-xs text-subtle">
                              JPG, PNG, WebP, GIF, or AVIF
                            </p>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
