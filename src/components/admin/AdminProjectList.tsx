"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { CATEGORIES } from "@/lib/categories";
import type { Project } from "@/lib/schemas/project";

type AdminProjectListProps = {
  projects: Project[];
};

function moveItem<T>(items: T[], index: number, direction: "up" | "down"): T[] {
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function AdminProjectList({ projects: initial }: AdminProjectListProps) {
  const router = useRouter();
  const [projects, setProjects] = useState(initial);
  const [pendingSlug, setPendingSlug] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const grouped = useMemo(() => {
    return CATEGORIES.map((category) => ({
      category,
      items: projects
        .filter((project) => project.category === category.id)
        .sort((a, b) => a.order - b.order),
    })).filter((group) => group.items.length > 0);
  }, [projects]);

  async function reorder(categoryId: string, items: Project[], fromIndex: number, direction: "up" | "down") {
    const nextItems = moveItem(items, fromIndex, direction);
    if (nextItems === items) return;

    const slug = items[fromIndex].slug;
    setPendingSlug(slug);
    setMessage("");

    // Optimistic local order
    const orderBySlug = new Map(
      nextItems.map((project, index) => [project.slug, index + 1]),
    );
    setProjects((current) =>
      current.map((project) =>
        orderBySlug.has(project.slug)
          ? { ...project, order: orderBySlug.get(project.slug)! }
          : project,
      ),
    );

    try {
      const res = await fetch("/api/admin/projects/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: categoryId,
          slugs: nextItems.map((project) => project.slug),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Reorder failed");
      }

      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      setProjects(initial);
      setMessage(error instanceof Error ? error.message : "Reorder failed");
    } finally {
      setPendingSlug(null);
    }
  }

  if (projects.length === 0) {
    return (
      <p className="text-sm text-muted">No projects yet. Create one above.</p>
    );
  }

  return (
    <div className="space-y-10">
      <p className="text-xs text-muted">
        Use ↑ ↓ to set row order on the site (per category)
      </p>

      {grouped.map(({ category, items }) => (
        <section key={category.id}>
          <h2 className="mb-3 text-xs uppercase tracking-wider text-subtle">
            {category.label}
          </h2>
          <div className="space-y-2">
            {items.map((project, index) => {
              const busy = pendingSlug === project.slug || isPending;

              return (
                <div
                  key={project.slug}
                  className="flex items-center gap-2 rounded-lg border border-border px-2 py-2 md:px-3"
                >
                  <div className="flex shrink-0 flex-col">
                    <button
                      type="button"
                      disabled={index === 0 || busy}
                      onClick={() =>
                        reorder(category.id, items, index, "up")
                      }
                      className="flex h-7 w-8 items-center justify-center text-sm text-muted transition-colors hover:text-foreground disabled:opacity-25"
                      aria-label={`Move ${project.client} up`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={index === items.length - 1 || busy}
                      onClick={() =>
                        reorder(category.id, items, index, "down")
                      }
                      className="flex h-7 w-8 items-center justify-center text-sm text-muted transition-colors hover:text-foreground disabled:opacity-25"
                      aria-label={`Move ${project.client} down`}
                    >
                      ↓
                    </button>
                  </div>

                  <Link
                    href={`/admin/projects/${project.slug}`}
                    className="flex min-w-0 flex-1 items-center justify-between rounded-md px-2 py-1.5 transition-colors hover:bg-foreground/5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm text-foreground">
                        {project.client}
                      </p>
                      <p className="text-xs text-muted">
                        {project.title} · {project.year}
                      </p>
                    </div>
                    <span className="ml-3 shrink-0 text-xs text-muted">
                      Edit →
                    </span>
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {message && (
        <p className="text-xs text-red-400">{message}</p>
      )}
    </div>
  );
}
