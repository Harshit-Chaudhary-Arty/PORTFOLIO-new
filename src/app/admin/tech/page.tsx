import { notFound } from "next/navigation";
import { TechAdminPanel } from "@/components/admin/TechAdminPanel";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";
import { listTechItems } from "@/lib/tech";

export default function AdminTechPage() {
  if (!isDevAdminEnabled()) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-5xl">
        <TechAdminPanel initialItems={listTechItems()} />
      </div>
    </div>
  );
}
