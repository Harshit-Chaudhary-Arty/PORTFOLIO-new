import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/ProjectEditor";
import { createUniqueSlug, getNextProjectOrder } from "@/lib/admin/projects-store";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";

export default function NewProjectPage() {
  if (!isDevAdminEnabled()) {
    notFound();
  }

  const emptyProject = {
    slug: createUniqueSlug("new-project"),
    title: "",
    type: "graphic-design" as const,
    category: "logos" as const,
    year: new Date().getFullYear(),
    client: "",
    description: "",
    tags: [],
    cover: "/media/placeholder.svg",
    gallery: [],
    featured: true,
    order: getNextProjectOrder("logos"),
  };

  return (
    <div className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-3xl">
        <ProjectEditor project={emptyProject} isNew />
      </div>
    </div>
  );
}
