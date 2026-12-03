"use client";

import { createContext, useContext } from "react";

/**
 * True once the first screen of images for the current tab has loaded.
 * Animated children wait for it so nothing plays on half-loaded content.
 */
export const RevealGateContext = createContext(true);

export function useRevealGateOpen() {
  return useContext(RevealGateContext);
}

/** Minimal centered loader. Fades in after a short delay so fast loads never flash it. */
export function GateLoader() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center animate-[loader-in_0.3s_0.2s_both]"
    >
      <span className="block h-5 w-5 animate-spin rounded-full border border-border border-t-foreground" />
    </div>
  );
}
