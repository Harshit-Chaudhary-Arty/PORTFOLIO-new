import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminProjectList } from "@/components/admin/AdminProjectList";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";
import { listProjectsFromDisk } from "@/lib/admin/projects-store";

export default function AdminPage() {
  if (!isDevAdminEnabled()) {
    notFound();
  }

  const projects = listProjectsFromDisk().filter(
    (project) =>
      project.category !== "visuals" &&
      project.category !== "apparels" &&
      project.category !== "ads",
  );

  return (
    <div className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted">Local dev only</p>
            <h1 className="mt-1 text-2xl text-foreground">Project editor</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/admin/visuals"
              className="text-xs text-muted hover:text-foreground"
            >
              Edit visuals →
            </Link>
            <Link
              href="/admin/apparels"
              className="text-xs text-muted hover:text-foreground"
            >
              Edit apparels →
            </Link>
            <Link
              href="/admin/ads"
              className="text-xs text-muted hover:text-foreground"
            >
              Edit ads →
            </Link>
            <Link
              href="/admin/tech-stack"
              className="text-xs text-muted hover:text-foreground"
            >
              Edit tech stack →
            </Link>
            <Link href="/" className="text-xs text-muted hover:text-foreground">
              View site →
            </Link>
          </div>
        </div>

        <Link
          href="/admin/projects/new"
          className="mb-8 inline-block rounded-md bg-foreground px-4 py-2 text-sm text-background"
        >
          + New project
        </Link>

        <AdminProjectList projects={projects} />
      </div>
    </div>
  );
}
