"use client";

import Lenis from "lenis";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { ProjectRow } from "@/components/ProjectRow";
import { VisualsGallery } from "@/components/VisualsGallery";
import { ScrollTrigger } from "@/lib/gsap-setup";
import type { Project } from "@/lib/schemas/project";

type WorkCarouselProps = {
  projects: Project[];
  categoryId: string;
  categoryLabel: string;
};

export function WorkCarousel({
  projects,
  categoryId,
  categoryLabel,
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

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let amount = 0;
    let frame = 0;

    const paintScrollFx = () => {
      if (amount < 0.04) {
        content.classList.remove("is-scroll-fx");
        return;
      }
      const blur = (amount * 0.65).toFixed(2);
      const shift = (amount * 1.25).toFixed(2);
      content.style.setProperty("--scroll-blur", `${blur}px`);
      content.style.setProperty("--scroll-chroma", `${shift}px`);
      content.classList.add("is-scroll-fx");
    };

    const followScroll = () => {
      const speed = Math.min(Math.abs(lenis.velocity) / 32, 1);
      amount += (speed - amount) * (speed > amount ? 0.45 : 0.18);
      paintScrollFx();
      if (amount > 0.03 || speed > 0.02) {
        frame = requestAnimationFrame(followScroll);
      } else {
        amount = 0;
        frame = 0;
        paintScrollFx();
      }
    };

    const onScroll = () => {
      ScrollTrigger.update();
      if (reducedMotion || frame) return;
      frame = requestAnimationFrame(followScroll);
    };
    lenis.on("scroll", onScroll);

    const onRefresh = () => lenis.resize();
    ScrollTrigger.addEventListener("refresh", onRefresh);
    ScrollTrigger.refresh();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      content.classList.remove("is-scroll-fx");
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
  }, [categoryLabel, categoryId, projects.length]);

  const isVisuals = categoryId === "visuals";

  return (
    <div
      ref={wrapperRef}
      data-lenis-work-scroll
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
    >
      <div
        ref={contentRef}
        className="px-5 pb-16 pt-2 md:px-8 md:pb-20 lg:px-10"
      >
        {projects.length === 0 ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <p className="text-sm text-subtle">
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
                  ? "w-full pt-12"
                  : "flex w-full flex-col gap-10 pt-12 md:gap-12 lg:gap-14"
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
