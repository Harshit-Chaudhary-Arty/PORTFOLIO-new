import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { getProjectsByCategory } from "@/lib/projects";
import { WorkPage } from "@/components/WorkPage";

export const dynamic = "force-dynamic";

export default function PersonalPage() {
  const projectsByCategory = Object.fromEntries(
    CATEGORIES.map((category) => [category.id, []]),
  ) as Record<CategoryId, ReturnType<typeof getProjectsByCategory>>;

  return (
    <WorkPage section="personal" projectsByCategory={projectsByCategory} />
  );
}
