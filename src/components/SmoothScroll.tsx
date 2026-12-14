"use client";

import { ReactLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import "lenis/dist/lenis.css";

type SmoothScrollProps = {
  children: ReactNode;
};

export function SmoothScroll({ children }: SmoothScrollProps) {
  const pathname = usePathname();
  // Admin (and other document-scroll pages) need native overflow — root Lenis
  // + height:100% locks the viewport and blocks scrolling long forms.
  const useLenis = pathname === "/design" || pathname === "/design/";

  if (!useLenis) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: 0.09,
        smoothWheel: true,
        syncTouch: false,
        touchMultiplier: 1.5,
        wheelMultiplier: 1,
        anchors: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        // Don't steal wheel events from nested scroll panels (home work area)
        prevent: (node) =>
          Boolean(
            node instanceof HTMLElement &&
              node.closest("[data-lenis-work-scroll]"),
          ),
      }}
    >
      {children}
    </ReactLenis>
  );
}
