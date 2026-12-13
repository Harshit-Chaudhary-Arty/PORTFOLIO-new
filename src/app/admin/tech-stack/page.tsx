import { notFound } from "next/navigation";
import { TechStackAdminPanel } from "@/components/admin/TechStackAdminPanel";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";
import { listTechStackItems } from "@/lib/tech-stack";

export default function AdminTechStackPage() {
  if (!isDevAdminEnabled()) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-3xl">
        <TechStackAdminPanel initialItems={listTechStackItems()} />
      </div>
    </div>
  );
}
