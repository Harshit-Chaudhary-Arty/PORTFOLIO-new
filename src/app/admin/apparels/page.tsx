import { notFound } from "next/navigation";
import { ApparelsAdminPanel } from "@/components/admin/ApparelsAdminPanel";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";
import { listApparelImages } from "@/lib/apparels";

export default function AdminApparelsPage() {
  if (!isDevAdminEnabled()) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-5xl">
        <ApparelsAdminPanel initialImages={listApparelImages()} />
      </div>
    </div>
  );
}
