"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CategoryRail } from "@/components/CategoryRail";
import { TopBar } from "@/components/TopBar";
import { WorkCarousel } from "@/components/WorkCarousel";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import type { Project } from "@/lib/schemas/project";

type WorkPageProps = {
  projectsByCategory: Record<CategoryId, Project[]>;
};

function firstAvailableCategory(
  projectsByCategory: Record<CategoryId, Project[]>,
): CategoryId {
  for (const category of CATEGORIES) {
    if (projectsByCategory[category.id]?.length) {
      return category.id;
    }
  }
  return CATEGORIES[0].id;
}

export function WorkPage({ projectsByCategory }: WorkPageProps) {
  const availableIds = useMemo(
    () =>
      CATEGORIES.filter((category) => projectsByCategory[category.id]?.length)
        .map((category) => category.id),
    [projectsByCategory],
  );

  const [activeCategory, setActiveCategory] = useState<CategoryId>(() =>
    firstAvailableCategory(projectsByCategory),
  );

  const categoryLabel =
    CATEGORIES.find((c) => c.id === activeCategory)?.label ?? activeCategory;

  const projects = projectsByCategory[activeCategory] ?? [];
  const showAdmin = isDevAdminEnabled();
  const isVisuals = activeCategory === "visuals";

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-background">
      <div className="page-glow" aria-hidden />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <TopBar />
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <CategoryRail
            activeCategory={activeCategory}
            availableIds={availableIds}
            onCategoryChange={setActiveCategory}
          />
          <div
            aria-hidden
            className="chrome-outer-corner pointer-events-none absolute top-14 left-44 z-20 hidden md:block lg:left-48"
          />
          <WorkCarousel
            projects={projects}
            categoryId={activeCategory}
            categoryLabel={categoryLabel}
          />
        </div>
      </div>

      {showAdmin && (
        <Link
          href={isVisuals ? "/admin/visuals" : "/admin"}
          className="fixed bottom-4 right-4 z-50 rounded-md border border-border bg-background px-3 py-1.5 text-xs text-muted transition-colors hover:border-foreground hover:text-foreground"
        >
          {isVisuals ? "Edit visuals" : "Edit projects"}
        </Link>
      )}
    </div>
  );
}
