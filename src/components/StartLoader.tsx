"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap-setup";
import { startLoader } from "@/lib/start-loader-store";

const GREETINGS = ["NAMASTE", "HELLO", "HOLA", "BONJOUR"] as const;

/** Shortest time the loader stays up: one pass through every greeting. */
const MIN_MS = 2600;
const MIN_MS_REDUCED = 500;
/** Never keep a visitor waiting longer than this. */
const MAX_MS = 9000;

/**
 * Full-screen intro shown once per page load. Greetings roll through while the
 * first screen of work images downloads behind it; once the minimum time has
 * passed and those images are ready, it slides away and the page animates in.
 */
export function StartLoader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const intro = root.querySelectorAll<HTMLElement>("[data-loader-in]");
    let timer: number | undefined;
    let exiting = false;

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(intro, { opacity: 1 });
      } else {
        gsap.fromTo(
          intro,
          { y: -60, opacity: 0, scale: 1.1, filter: "blur(9px)" },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            filter: "blur(0px)",
            duration: 1.4,
            ease: "power2.out",
          },
        );
      }
    }, root);

    const exit = () => {
      if (exiting) return;
      exiting = true;

      gsap.to(root, {
        y: reduced ? 0 : 300,
        opacity: 0,
        filter: reduced ? "none" : "blur(10px)",
        duration: reduced ? 0.3 : 0.6,
        ease: "power2.in",
        onComplete: () => setMounted(false),
      });

      // Let the page start animating just as the loader begins to leave.
      gsap.delayedCall(reduced ? 0 : 0.25, () => startLoader.markDone());
    };

    const started = performance.now();
    const minMs = reduced ? MIN_MS_REDUCED : MIN_MS;

    const tick = () => {
      const { gatePresent, contentReady } = startLoader.get();
      const elapsed = performance.now() - started;
      const ready = !gatePresent || contentReady;

      if ((elapsed >= minMs && ready) || elapsed >= MAX_MS) {
        exit();
        return;
      }
      timer = window.setTimeout(tick, 100);
    };

    timer = window.setTimeout(tick, minMs);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      id="start-loader"
      role="status"
      aria-live="polite"
      aria-label="Welcome"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-background text-foreground"
    >
      <div
        data-loader-in
        className="flex items-center gap-[0.4em] text-[clamp(1.875rem,3.4vw,3rem)] leading-none opacity-0"
      >
        <span className="inline-block h-[1.25em] overflow-hidden">
          <span className="flex flex-col text-center leading-[1.25em] motion-safe:animate-[greeting-cycle_2.8s_ease_infinite]">
            {GREETINGS.map((greeting) => (
              <span key={greeting} className="block h-[1.25em]">
                {greeting}
              </span>
            ))}
          </span>
        </span>
        <span aria-hidden>🙏🏻</span>
      </div>
    </div>
  );
}
