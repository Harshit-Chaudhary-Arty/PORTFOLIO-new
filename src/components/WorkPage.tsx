"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { WorkCarousel } from "@/components/WorkCarousel";
import type { ApparelImage } from "@/lib/apparel-image";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import type { Project } from "@/lib/schemas/project";
import { tabsForSection, type SectionId } from "@/lib/sections";

type WorkPageProps = {
  section: SectionId;
  projectsByCategory: Record<CategoryId, Project[]>;
  apparelImages?: ApparelImage[];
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

export function WorkPage({
  section,
  projectsByCategory,
  apparelImages = [],
}: WorkPageProps) {
  const designTabs = useMemo(
    () =>
      CATEGORIES.filter(
        (category) =>
          category.id === "apparels" || projectsByCategory[category.id]?.length,
      ).map(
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
  const editHref =
    activeCategory === "visuals"
      ? "/admin/visuals"
      : activeCategory === "apparels"
        ? "/admin/apparels"
        : "/admin";
  const editLabel =
    activeCategory === "visuals"
      ? "Edit visuals"
      : activeCategory === "apparels"
        ? "Edit apparels"
        : "Edit projects";

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-background">
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <TopBar
          tabs={sectionTabs}
          activeTabId={activeTab?.id ?? ""}
          onTabChange={setActiveId}
        />
        <div className="flex min-h-0 flex-1 flex-col">
          <WorkCarousel
            projects={projects}
            categoryId={activeTab?.id ?? section}
            categoryLabel={categoryLabel}
            apparelImages={apparelImages}
          />
        </div>
      </div>

      {showAdmin && (
        <Link
          href={editHref}
          className="fixed bottom-4 right-4 z-50 rounded-md border border-border bg-background px-3 py-1.5 text-xs text-muted transition-colors hover:border-foreground hover:text-foreground"
        >
          {editLabel}
        </Link>
      )}
    </div>
  );
}
