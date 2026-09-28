"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CategoryRail } from "@/components/CategoryRail";
import { TopBar } from "@/components/TopBar";
import { WorkCarousel } from "@/components/WorkCarousel";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import type { Project } from "@/lib/schemas/project";
import { tabsForSection, type SectionId } from "@/lib/sections";

type WorkPageProps = {
  section: SectionId;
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

export function WorkPage({ section, projectsByCategory }: WorkPageProps) {
  const designTabs = useMemo(
    () =>
      CATEGORIES.filter((category) => projectsByCategory[category.id]?.length).map(
        (category) => ({ id: category.id, label: category.label }),
      ),
    [projectsByCategory],
  );

  const sectionTabs = section === "design" ? designTabs : tabsForSection(section);

  const [activeId, setActiveId] = useState(() => sectionTabs[0]?.id ?? "");

  useEffect(() => {
    setActiveId(sectionTabs[0]?.id ?? "");
  }, [section]);

  const activeTab =
    sectionTabs.find((tab) => tab.id === activeId) ?? sectionTabs[0];
  const activeCategory = (activeTab?.id ?? "") as CategoryId;
  const categoryLabel = activeTab?.label ?? "";
  const projects =
    section === "design" ? (projectsByCategory[activeCategory] ?? []) : [];

  const showAdmin = isDevAdminEnabled() && section === "design";
  const isVisuals = activeCategory === "visuals";

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-background">
      <div className="page-glow" aria-hidden />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <TopBar />
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <CategoryRail
            tabs={sectionTabs}
            activeId={activeTab?.id ?? ""}
            onChange={setActiveId}
          />
          <div
            aria-hidden
            className="chrome-outer-corner pointer-events-none absolute top-14 left-44 z-20 hidden md:block lg:left-48"
          />
          <WorkCarousel
            projects={projects}
            categoryId={activeTab?.id ?? section}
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
