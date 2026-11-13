"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import type { AdCampaign } from "@/lib/schemas/ad-campaign";

type AdsAdminPanelProps = {
  initialCampaigns: AdCampaign[];
};

function moveItem<T>(items: T[], index: number, direction: "up" | "down"): T[] {
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function AdsAdminPanel({ initialCampaigns }: AdsAdminPanelProps) {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [brand, setBrand] = useState("");
  const [title, setTitle] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [creating, setCreating] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const sorted = useMemo(
    () => [...campaigns].sort((a, b) => a.order - b.order),
    [campaigns],
  );

  function refresh() {
    startTransition(() => router.refresh());
  }

  function replaceCampaign(next: AdCampaign) {
    setCampaigns((current) =>
      current.map((item) => (item.slug === next.slug ? next : item)),
    );
  }

  async function createCampaign() {
    if (!brand.trim()) {
      setMessage("Brand name is required.");
      return;
    }

    setCreating(true);
    setMessage("");

    try {
      const res = await fetch("/api/admin/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: brand.trim(),
          title: title.trim() || "Ad campaign",
          year,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Create failed");

      setCampaigns((current) => [...current, data.campaign]);
      setBrand("");
      setTitle("");
      setMessage("Campaign created. Upload creatives below.");
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  async function saveMeta(campaign: AdCampaign) {
    setBusyKey(campaign.slug);
    setMessage("");

    try {
      const res = await fetch("/api/admin/ads", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: campaign.slug,
          brand: campaign.brand,
          title: campaign.title,
          year: campaign.year,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      replaceCampaign(data.campaign);
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function reorderCampaigns(fromIndex: number, direction: "up" | "down") {
    const nextItems = moveItem(sorted, fromIndex, direction);
    if (nextItems === sorted) return;

    setBusyKey(sorted[fromIndex].slug);
    setCampaigns(nextItems.map((item, index) => ({ ...item, order: index + 1 })));

    try {
      const res = await fetch("/api/admin/ads", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slugs: nextItems.map((item) => item.slug) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Reorder failed");
      setCampaigns(data.campaigns);
      refresh();
    } catch (error) {
      setCampaigns(initialCampaigns);
      setMessage(error instanceof Error ? error.message : "Reorder failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function uploadImages(slug: string, files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusyKey(`${slug}:upload`);
    setMessage("");

    try {
      const body = new FormData();
      body.append("slug", slug);
      for (const file of Array.from(files)) body.append("files", file);

      const res = await fetch("/api/admin/ads", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      replaceCampaign(data.campaign);
      setMessage(
        data.campaign.images.length === 1
          ? "Creative added."
          : "Creatives added.",
      );
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function reorderImages(slug: string, images: string[]) {
    setBusyKey(`${slug}:images`);
    try {
      const res = await fetch("/api/admin/ads", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, images }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Reorder failed");
      replaceCampaign(data.campaign);
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Reorder failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function removeImage(slug: string, image: string) {
    if (!confirm("Delete this creative?")) return;
    setBusyKey(`${slug}:delete-image`);
    try {
      const res = await fetch(
        `/api/admin/ads?slug=${encodeURIComponent(slug)}&image=${encodeURIComponent(image)}`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Delete failed");
      replaceCampaign(data.campaign);
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function removeCampaign(slug: string) {
    if (!confirm("Delete this whole brand campaign and its images?")) return;
    setBusyKey(slug);
    try {
      const res = await fetch(
        `/api/admin/ads?slug=${encodeURIComponent(slug)}`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Delete failed");
      setCampaigns((current) => current.filter((item) => item.slug !== slug));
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
          <h1 className="mt-2 text-2xl text-foreground">Edit ads</h1>
          <p className="mt-1 text-xs text-muted">
            One row per brand. Upload square, story, or wide creatives into each
            campaign.
          </p>
        </div>
        <Link href="/" className="text-xs text-muted hover:text-foreground">
          View site →
        </Link>
      </div>

      <section className="rounded-xl border border-border p-5">
        <h2 className="text-sm text-foreground">New brand campaign</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block text-xs text-muted">
            Brand
            <input
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              placeholder="OurKarma"
              className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </label>
          <label className="block text-xs text-muted">
            Campaign title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="End of season sale"
              className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </label>
          <label className="block text-xs text-muted">
            Year
            <input
              type="number"
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
              className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </label>
        </div>
        <button
          type="button"
          disabled={creating}
          onClick={() => void createCampaign()}
          className="mt-5 rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
        >
          {creating ? "Creating…" : "+ Add campaign"}
        </button>
      </section>

      {message && <p className="text-xs text-muted">{message}</p>}

      {sorted.length === 0 ? (
        <p className="text-sm text-muted">No campaigns yet. Create one above.</p>
      ) : (
        <ul className="space-y-8">
          {sorted.map((campaign, index) => {
            const busy = busyKey !== null || isPending;

            return (
              <li
                key={campaign.slug}
                className="rounded-xl border border-border p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-3">
                    <label className="block text-xs text-muted">
                      Brand
                      <input
                        value={campaign.brand}
                        onChange={(event) =>
                          setCampaigns((current) =>
                            current.map((item) =>
                              item.slug === campaign.slug
                                ? { ...item, brand: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs text-muted">
                      Title
                      <input
                        value={campaign.title}
                        onChange={(event) =>
                          setCampaigns((current) =>
                            current.map((item) =>
                              item.slug === campaign.slug
                                ? { ...item, title: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs text-muted">
                      Year
                      <input
                        type="number"
                        value={campaign.year}
                        onChange={(event) =>
                          setCampaigns((current) =>
                            current.map((item) =>
                              item.slug === campaign.slug
                                ? {
                                    ...item,
                                    year: Number(event.target.value),
                                  }
                                : item,
                            ),
                          )
                        }
                        className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busy || index === 0}
                      onClick={() => void reorderCampaigns(index, "up")}
                      className="text-xs text-muted hover:text-foreground disabled:opacity-30"
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      disabled={busy || index === sorted.length - 1}
                      onClick={() => void reorderCampaigns(index, "down")}
                      className="text-xs text-muted hover:text-foreground disabled:opacity-30"
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void saveMeta(campaign)}
                      className="text-xs text-foreground underline underline-offset-4 disabled:opacity-40"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void removeCampaign(campaign.slug)}
                      className="text-xs text-muted hover:text-foreground disabled:opacity-40"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 py-8 transition-colors hover:border-muted">
                  <span className="text-sm text-foreground">
                    {busyKey === `${campaign.slug}:upload`
                      ? "Uploading…"
                      : "Drop creatives or click to upload"}
                  </span>
                  <span className="mt-1 text-xs text-subtle">
                    JPG, PNG, WebP, GIF · square / story / wide
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    multiple
                    className="sr-only"
                    disabled={busy}
                    onChange={(event) => {
                      void uploadImages(campaign.slug, event.target.files);
                      event.target.value = "";
                    }}
                  />
                </label>

                {campaign.images.length > 0 && (
                  <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {campaign.images.map((src, imageIndex) => (
                      <li
                        key={src}
                        className="group relative aspect-square overflow-hidden rounded-[2px] border border-border bg-surface"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-black/60 px-1.5 py-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            disabled={busy || imageIndex === 0}
                            onClick={() =>
                              void reorderImages(
                                campaign.slug,
                                moveItem(campaign.images, imageIndex, "up"),
                              )
                            }
                            className="text-[10px] text-white disabled:opacity-30"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void removeImage(campaign.slug, src)}
                            className="text-[10px] text-white"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            disabled={
                              busy || imageIndex === campaign.images.length - 1
                            }
                            onClick={() =>
                              void reorderImages(
                                campaign.slug,
                                moveItem(campaign.images, imageIndex, "down"),
                              )
                            }
                            className="text-[10px] text-white disabled:opacity-30"
                          >
                            →
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
