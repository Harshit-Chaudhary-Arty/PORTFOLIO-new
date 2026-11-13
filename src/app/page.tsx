import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { listAdCampaigns } from "@/lib/ads";
import { listApparelImages } from "@/lib/apparels";
import { getProjectsByCategory } from "@/lib/projects";
import { WorkPage } from "@/components/WorkPage";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const projectsByCategory = Object.fromEntries(
    CATEGORIES.map((category) => [
      category.id,
      getProjectsByCategory(category.id),
    ]),
  ) as Record<CategoryId, ReturnType<typeof getProjectsByCategory>>;

  return (
    <WorkPage
      section="design"
      projectsByCategory={projectsByCategory}
      apparelImages={listApparelImages()}
      adCampaigns={listAdCampaigns()}
    />
  );
}
