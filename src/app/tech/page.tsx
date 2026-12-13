import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { getProjectsByCategory } from "@/lib/projects";
import { listTechStackItems } from "@/lib/tech-stack";
import { WorkPage } from "@/components/WorkPage";

export default function TechPage() {
  const projectsByCategory = Object.fromEntries(
    CATEGORIES.map((category) => [category.id, []]),
  ) as unknown as Record<CategoryId, ReturnType<typeof getProjectsByCategory>>;

  return (
    <WorkPage
      section="tech"
      projectsByCategory={projectsByCategory}
      techStackItems={listTechStackItems()}
    />
  );
}
