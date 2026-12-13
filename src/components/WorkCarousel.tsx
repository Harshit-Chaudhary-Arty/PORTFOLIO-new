"use client";

import Lenis from "lenis";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { AdsGallery } from "@/components/AdsGallery";
import { ApparelGallery } from "@/components/ApparelGallery";
import { ProjectRow } from "@/components/ProjectRow";
import { GateLoader, RevealGateContext } from "@/components/RevealGate";
import { TechStackGallery } from "@/components/TechStackGallery";
import { VisualsGallery } from "@/components/VisualsGallery";
import type { ApparelImage } from "@/lib/apparel-image";
import { ScrollTrigger } from "@/lib/gsap-setup";
import type { AdCampaign } from "@/lib/schemas/ad-campaign";
import type { Project } from "@/lib/schemas/project";
import type { TechStackItem } from "@/lib/schemas/tech-stack";
import { startLoader, useStartLoaderDone } from "@/lib/start-loader-store";

/** Tabs whose first screen has loaded this session; they reopen instantly. */
const readyCategories = new Set<string>();
/** Give up waiting (and show the content anyway) after this long. */
const GATE_TIMEOUT_MS = 8000;

type WorkCarouselProps = {
  projects: Project[];
  categoryId: string;
  categoryLabel: string;
  apparelImages?: ApparelImage[];
  adCampaigns?: AdCampaign[];
  techStackItems?: TechStackItem[];
};

export function WorkCarousel({
  projects,
  categoryId,
  categoryLabel,
  apparelImages = [],
  adCampaigns = [],
  techStackItems = [],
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
  }, [
    categoryLabel,
    categoryId,
    projects.length,
    adCampaigns.length,
    techStackItems.length,
  ]);

  // First-load gate: hold the tab's content (and its entrance animations)
  // until the first screen of images has loaded, showing a minimal loader.
  // Tabs that were already loaded once in this session open instantly.
  const [readyId, setReadyId] = useState<string | null>(null);
  const startDone = useStartLoaderDone();
  const loaded = readyId === categoryId || readyCategories.has(categoryId);
  // Content is revealed only after the images are in AND the start loader left.
  const gateOpen = loaded && startDone;

  useEffect(() => {
    startLoader.registerGate();
  }, []);

  useEffect(() => {
    if (loaded) startLoader.markContentReady();
  }, [loaded]);

  useEffect(() => {
    if (readyCategories.has(categoryId)) return;

    let timer: number | undefined;
    let stable = 0;
    const started = performance.now();

    const finish = () => {
      readyCategories.add(categoryId);
      setReadyId(categoryId);
    };

    const check = () => {
      const scope = contentRef.current?.querySelector<HTMLElement>(
        `[data-cat="${categoryId}"]`,
      );
      const elapsed = performance.now() - started;
      let ok = false;

      if (scope) {
        const viewportBottom = window.innerHeight + 150;
        const firstScreen = [...scope.querySelectorAll("img")].filter((img) => {
          const rect = img.getBoundingClientRect();
          return rect.width > 0 && rect.bottom > 0 && rect.top < viewportBottom;
        });

        if (firstScreen.length > 0) {
          ok = firstScreen.every((img) => img.complete);
        } else {
          // No images (empty tab) and nothing still measuring: nothing to wait for.
          ok = !scope.querySelector(".animate-pulse") && elapsed > 600;
        }
      }

      stable = ok ? stable + 1 : 0;
      if (stable >= 2 || elapsed > GATE_TIMEOUT_MS) {
        finish();
        return;
      }
      timer = window.setTimeout(check, 100);
    };

    timer = window.setTimeout(check, 100);
    return () => window.clearTimeout(timer);
  }, [categoryId]);

  const isVisuals = categoryId === "visuals";
  const isApparels = categoryId === "apparels";
  const isAds = categoryId === "ads";
  const isTechStack = categoryId === "tech-stack";

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
    {startDone && !loaded && <GateLoader />}
    <div
      ref={wrapperRef}
      data-lenis-work-scroll
      className="min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain"
    >
      <div
        ref={contentRef}
        data-reveal-gate={gateOpen ? "open" : "closed"}
        className={`px-5 pt-[var(--shell-pad-top)] pb-16 transition-opacity duration-300 md:px-8 md:pb-20 lg:px-10 ${
          gateOpen ? "opacity-100" : "opacity-0"
        }`}
      >
        <RevealGateContext.Provider value={gateOpen}>
        {isApparels ? (
          <div data-cat={categoryId}>
            <ApparelGallery images={apparelImages} />
          </div>
        ) : isAds ? (
          <div data-cat={categoryId}>
            <AdsGallery campaigns={adCampaigns} />
          </div>
        ) : isTechStack ? (
          <div data-cat={categoryId}>
            <TechStackGallery items={techStackItems} />
          </div>
        ) : projects.length === 0 ? (
          <div
            data-cat={categoryId}
            className="flex min-h-[40vh] items-center justify-center"
          >
            <p className="text-sm text-muted">
              No work in {categoryLabel} yet.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={categoryId}
              data-cat={categoryId}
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
        </RevealGateContext.Provider>
      </div>
    </div>
    </div>
  );
}
