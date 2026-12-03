"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { WorkCarousel } from "@/components/WorkCarousel";
import {
  ImageDimensionsProvider,
  type ImageDimensions,
} from "@/hooks/useImageDimensions";
import type { ApparelImage } from "@/lib/apparel-image";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import type { AdCampaign } from "@/lib/schemas/ad-campaign";
import type { Project } from "@/lib/schemas/project";
import { tabsForSection, type SectionId } from "@/lib/sections";

type WorkPageProps = {
  section: SectionId;
  projectsByCategory: Record<CategoryId, Project[]>;
  apparelImages?: ApparelImage[];
  adCampaigns?: AdCampaign[];
  /** Server-measured image sizes (src -> width/height). */
  imageDimensions?: Record<string, ImageDimensions>;
};

export function WorkPage({
  section,
  projectsByCategory,
  apparelImages = [],
  adCampaigns = [],
  imageDimensions = {},
}: WorkPageProps) {
  const designTabs = useMemo(
    () =>
      CATEGORIES.filter(
        (category) =>
          category.id === "apparels" ||
          category.id === "ads" ||
          projectsByCategory[category.id]?.length,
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
        : activeCategory === "ads"
          ? "/admin/ads"
          : "/admin";
  const editLabel =
    activeCategory === "visuals"
      ? "Edit visuals"
      : activeCategory === "apparels"
        ? "Edit apparels"
        : activeCategory === "ads"
          ? "Edit ads"
          : "Edit projects";

  return (
    <ImageDimensionsProvider value={imageDimensions}>
    <div className="relative">
      <AppShell
        fillViewport
        tabs={sectionTabs}
        activeTabId={activeTab?.id ?? ""}
        onTabChange={setActiveId}
      >
        <WorkCarousel
          projects={projects}
          categoryId={activeTab?.id ?? section}
          categoryLabel={categoryLabel}
          apparelImages={apparelImages}
          adCampaigns={adCampaigns}
        />
      </AppShell>

      {showAdmin && (
        <Link
          href={editHref}
          className="fixed bottom-14 right-4 z-50 rounded-md border border-border bg-background px-3 py-1.5 text-xs text-muted transition-colors hover:border-foreground hover:text-foreground"
        >
          {editLabel}
        </Link>
      )}
    </div>
    </ImageDimensionsProvider>
  );
}
