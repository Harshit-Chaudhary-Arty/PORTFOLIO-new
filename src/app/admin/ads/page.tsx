import { notFound } from "next/navigation";
import { AdsAdminPanel } from "@/components/admin/AdsAdminPanel";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";
import { listAdCampaigns } from "@/lib/ads";

export default function AdminAdsPage() {
  if (!isDevAdminEnabled()) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-5xl">
        <AdsAdminPanel initialCampaigns={listAdCampaigns()} />
      </div>
    </div>
  );
}
