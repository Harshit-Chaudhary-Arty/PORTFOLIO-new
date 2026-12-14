import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { listAdCampaigns } from "@/lib/ads";
import { listApparelImages } from "@/lib/apparels";
import { getImageDimensionsMap } from "@/lib/image-dimensions";
import { getProjectImages } from "@/lib/project-row-layout";
import { getProjectsByCategory } from "@/lib/projects";
import { WorkPage } from "@/components/WorkPage";

export default async function DesignPage() {
  const projectsByCategory = Object.fromEntries(
    CATEGORIES.map((category) => [
      category.id,
      getProjectsByCategory(category.id),
    ]),
  ) as Record<CategoryId, ReturnType<typeof getProjectsByCategory>>;

  const adCampaigns = listAdCampaigns();

  // Measure image sizes here (server) so the browser can lay out every row
  // immediately instead of downloading all images first just to measure them.
  const imageDimensions = await getImageDimensionsMap([
    ...Object.values(projectsByCategory).flatMap((projects) =>
      projects.flatMap(getProjectImages),
    ),
    ...adCampaigns.flatMap((campaign) => campaign.images),
  ]);

  return (
    <WorkPage
      section="design"
      projectsByCategory={projectsByCategory}
      apparelImages={listApparelImages()}
      adCampaigns={adCampaigns}
      imageDimensions={imageDimensions}
    />
  );
}
