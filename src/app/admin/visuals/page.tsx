import { notFound } from "next/navigation";
import { VisualsAdminPanel } from "@/components/admin/VisualsAdminPanel";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";
import { listVisualsFromDisk } from "@/lib/admin/projects-store";

export default function AdminVisualsPage() {
  if (!isDevAdminEnabled()) {
    notFound();
  }

  const visuals = listVisualsFromDisk();

  return (
    <div className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-5xl">
        <VisualsAdminPanel initialVisuals={visuals} />
      </div>
    </div>
  );
}
