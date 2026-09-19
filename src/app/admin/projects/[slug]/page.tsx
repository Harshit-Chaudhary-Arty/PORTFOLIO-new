import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/ProjectEditor";
import { getProjectFromDisk } from "@/lib/admin/projects-store";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";

type EditProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  if (!isDevAdminEnabled()) {
    notFound();
  }

  const { slug } = await params;
  const project = getProjectFromDisk(slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-3xl">
        <ProjectEditor project={project} />
      </div>
    </div>
  );
}
