"use client";

import Lenis from "lenis";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { AdsGallery } from "@/components/AdsGallery";
import { ApparelGallery } from "@/components/ApparelGallery";
import { ProjectRow } from "@/components/ProjectRow";
import { VisualsGallery } from "@/components/VisualsGallery";
import type { ApparelImage } from "@/lib/apparel-image";
import { ScrollTrigger } from "@/lib/gsap-setup";
import type { AdCampaign } from "@/lib/schemas/ad-campaign";
import type { Project } from "@/lib/schemas/project";

type WorkCarouselProps = {
  projects: Project[];
  categoryId: string;
  categoryLabel: string;
  apparelImages?: ApparelImage[];
  adCampaigns?: AdCampaign[];
};

export function WorkCarousel({
  projects,
  categoryId,
  categoryLabel,
  apparelImages = [],
  adCampaigns = [],
}: WorkCarouselProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    const lenis = new Lenis({
      wrapper,
      content,
      autoRaf: true,
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: true,
      touchMultiplier: 1.4,
      wheelMultiplier: 1,
      overscroll: true,
      allowNestedScroll: true,
    });

    lenisRef.current = lenis;

    ScrollTrigger.scrollerProxy(wrapper, {
      scrollTop(value) {
        if (typeof value === "number") {
          lenis.scrollTo(value, { immediate: true });
        }
        return lenis.scroll;
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        };
      },
    });

    ScrollTrigger.defaults({ scroller: wrapper });

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const onRefresh = () => lenis.resize();
    ScrollTrigger.addEventListener("refresh", onRefresh);
    ScrollTrigger.refresh();

    return () => {
      lenis.off("scroll", onScroll);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      ScrollTrigger.defaults({ scroller: document.body });
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.vars.scroller === wrapper) trigger.kill();
      });
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    lenisRef.current?.resize();
    lenisRef.current?.scrollTo(0, { immediate: true });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [categoryLabel, categoryId, projects.length, adCampaigns.length]);

  const isVisuals = categoryId === "visuals";
  const isApparels = categoryId === "apparels";
  const isAds = categoryId === "ads";

  return (
    <div
      ref={wrapperRef}
      data-lenis-work-scroll
      className="min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain"
    >
      <div
        ref={contentRef}
        className="px-5 pt-[var(--shell-pad-top)] pb-16 md:px-8 md:pb-20 lg:px-10"
      >
        {isApparels ? (
          <ApparelGallery images={apparelImages} />
        ) : isAds ? (
          <AdsGallery campaigns={adCampaigns} />
        ) : projects.length === 0 ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <p className="text-sm text-muted">
              No work in {categoryLabel} yet.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={categoryId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className={
                isVisuals
                  ? "w-full"
                  : "flex w-full flex-col gap-10 md:gap-12 lg:gap-14"
              }
            >
              {isVisuals ? (
                <VisualsGallery projects={projects} />
              ) : (
                projects.map((project, index) => (
                  <ProjectRow
                    key={project.slug}
                    project={project}
                    priority={index === 0}
                  />
                ))
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
