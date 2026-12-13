import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { OverviewGallery } from "@/components/OverviewGallery";
import { OverviewStatement } from "@/components/OverviewStatement";
import { listOverviewGalleryTiles } from "@/lib/overview-images";
import { HOME_TABS } from "@/lib/sections";

export const metadata: Metadata = {
  title: "Overview",
  description: "Studio overview — freelance graphic design and video.",
};

export default async function OverviewPage() {
  const images = await listOverviewGalleryTiles();

  return (
    <AppShell tabs={HOME_TABS} activeTabId="overview">
      <main className="flex min-h-full flex-col px-5 pt-[var(--shell-pad-top)] pb-6 md:h-full md:px-8 lg:px-10">
        <OverviewStatement />
        <OverviewGallery images={images} />
      </main>
    </AppShell>
  );
}
