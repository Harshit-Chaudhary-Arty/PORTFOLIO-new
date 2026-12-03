import { useSyncExternalStore } from "react";

/**
 * Tiny shared state between the start loader and the work page, so the
 * loader can wait for the first tab's images and the page can hold its
 * entrance animations until the loader has left.
 */
type StartLoaderState = {
  /** Loader has exited (or isn't going to play): page animations may start. */
  done: boolean;
  /** A page with an image gate (the work page) is mounted. */
  gatePresent: boolean;
  /** That page's first screen of images has loaded. */
  contentReady: boolean;
};

let state: StartLoaderState = {
  done: false,
  gatePresent: false,
  contentReady: false,
};

const listeners = new Set<() => void>();

function update(patch: Partial<StartLoaderState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const startLoader = {
  get: () => state,
  markDone: () => update({ done: true }),
  registerGate: () => update({ gatePresent: true }),
  markContentReady: () => update({ contentReady: true }),
};

/** True once the start loader has finished. False on the server. */
export function useStartLoaderDone(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => state.done,
    () => false,
  );
}
