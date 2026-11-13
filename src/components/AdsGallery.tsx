"use client";

import { useState } from "react";
import { ImageLightbox } from "@/components/ImageLightbox";
import { ProjectImageMosaic } from "@/components/ProjectImageMosaic";
import type { AdCampaign } from "@/lib/schemas/ad-campaign";

type AdsGalleryProps = {
  campaigns: AdCampaign[];
};

function AdCampaignRow({
  campaign,
  priority = false,
}: {
  campaign: AdCampaign;
  priority?: boolean;
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [rowWidth, setRowWidth] = useState(0);

  function openLightbox(index: number) {
    setLightboxIndex(
      Math.min(Math.max(index, 0), Math.max(campaign.images.length - 1, 0)),
    );
    setLightboxOpen(true);
  }

  return (
    <section className="w-full">
      <div
        className="mb-4 flex items-baseline justify-between gap-6"
        style={rowWidth > 0 ? { width: rowWidth } : undefined}
      >
        <p className="min-w-0 truncate text-xs text-muted">{campaign.brand}</p>
        <p className="min-w-0 truncate text-right text-xs text-muted">
          {campaign.title} · {campaign.year}
        </p>
      </div>

      {campaign.images.length === 0 ? (
        <div className="flex h-[200px] w-full items-center justify-center rounded-[2px] border border-dashed border-border md:h-[260px]">
          <span className="text-xs text-subtle">No creatives yet</span>
        </div>
      ) : (
        <>
          <ProjectImageMosaic
            images={campaign.images}
            title={campaign.title}
            priority={priority}
            onImageClick={openLightbox}
            onRowWidth={setRowWidth}
          />
          <ImageLightbox
            images={campaign.images}
            initialIndex={lightboxIndex}
            open={lightboxOpen}
            onClose={() => setLightboxOpen(false)}
            title={campaign.title}
          />
        </>
      )}
    </section>
  );
}

export function AdsGallery({ campaigns }: AdsGalleryProps) {
  if (campaigns.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-muted">No ads yet.</p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-10 md:gap-12 lg:gap-14">
      {campaigns.map((campaign, index) => (
        <AdCampaignRow
          key={campaign.slug}
          campaign={campaign}
          priority={index === 0}
        />
      ))}
    </div>
  );
}
