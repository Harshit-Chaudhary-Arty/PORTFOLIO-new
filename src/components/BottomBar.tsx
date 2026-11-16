"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SiteLinkId } from "@/lib/site";
import { SITE } from "@/lib/site";

function isExternal(href: string) {
  return (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:")
  );
}

function formatLoadTime(ms: number) {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)}s`;
}

function readNavLoadMs() {
  const nav = performance.getEntriesByType(
    "navigation",
  )[0] as PerformanceNavigationTiming | undefined;
  if (!nav) return null;
  const end = nav.loadEventEnd || nav.domComplete || nav.responseEnd;
  if (!end || end <= 0) return null;
  return Math.max(0, end - nav.startTime);
}

function SocialIcon({ id }: { id: SiteLinkId }) {
  if (id === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="size-[18px]"
        fill="url(#ig-fill)"
      >
        <defs>
          <radialGradient id="ig-fill" cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#fdf497" />
            <stop offset="5%" stopColor="#fdf497" />
            <stop offset="45%" stopColor="#fd5949" />
            <stop offset="60%" stopColor="#d6249f" />
            <stop offset="90%" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.9.3 2.3.4.6.2 1 .5 1.5 1 .4.4.7.9 1 1.5.2.4.4 1.1.4 2.3.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.3 1.9-.4 2.3-.2.6-.5 1-1 1.5-.4.4-.9.7-1.5 1-.4.2-1.1.4-2.3.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.9-.3-2.3-.4-.6-.2-1-.5-1.5-1-.4-.4-.7-.9-1-1.5-.2-.4-.4-1.1-.4-2.3C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.3-1.9.4-2.3.2-.6.5-1 1-1.5.4-.4.9-.7 1.5-1 .4-.2 1.1-.4 2.3-.4C8.4 2.2 8.8 2.2 12 2.2zm0 1.8c-3.2 0-3.5 0-4.8.1-1.1 0-1.8.2-2.2.4-.5.2-.8.4-1.1.7-.3.3-.5.6-.7 1.1-.2.4-.3 1-.4 2.2 0 1.2-.1 1.6-.1 4.8s0 3.5.1 4.8c0 1.1.2 1.8.4 2.2.2.5.4.8.7 1.1.3.3.6.5 1.1.7.4.2 1 .3 2.2.4 1.2 0 1.6.1 4.8.1s3.5 0 4.8-.1c1.1 0 1.8-.2 2.2-.4.5-.2.8-.4 1.1-.7.3-.3.5-.6.7-1.1.2-.4.3-1 .4-2.2 0-1.2.1-1.6.1-4.8s0-3.5-.1-4.8c0-1.1-.2-1.8-.4-2.2-.2-.5-.4-.8-.7-1.1-.3-.3-.6-.5-1.1-.7-.4-.2-1-.3-2.2-.4-1.3-.1-1.6-.1-4.8-.1zm0 3.1a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8zm0 1.8a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2zm6.4-2.1a1.2 1.2 0 1 1-2.3 0 1.2 1.2 0 0 1 2.3 0z" />
      </svg>
    );
  }

  if (id === "x") {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="size-[18px] text-foreground"
        fill="currentColor"
      >
        <path d="M18.2 2H21l-6.6 7.5L22 22h-6.2l-4.9-6.4L5.4 22H2.6l7-8L2 2h6.3l4.4 5.8L18.2 2zm-1.1 18h1.7L7 3.9H5.2L17.1 20z" />
      </svg>
    );
  }

  if (id === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]" fill="#0A66C2">
        <path d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2zM8 19H5v-9h3zM6.5 8.3A1.7 1.7 0 1 1 6.5 5a1.7 1.7 0 0 1 0 3.3zM19 19h-3v-4.7c0-1.3-.5-2.2-1.7-2.2-.9 0-1.4.6-1.6 1.2-.1.2-.1.5-.1.8V19h-3s0-8.2 0-9h3v1.3c.4-.6 1.1-1.5 2.8-1.5 2 0 3.6 1.3 3.6 4.2V19z" />
      </svg>
    );
  }

  if (id === "github") {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="size-[18px] text-foreground"
        fill="currentColor"
      >
        <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7c-.1-.2-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c2-.1 2.8-1 2.8-1 .5 1.4.2 2.5.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5A10 10 0 0 0 12 2z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]" fill="#EA4335">
      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5L4 8V6l8 5 8-5v2z" />
    </svg>
  );
}

function BottomStatus() {
  const [loadLabel, setLoadLabel] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let tries = 0;

    const tick = () => {
      if (cancelled) return;
      const ms = readNavLoadMs();
      if (ms != null && ms > 0) {
        setLoadLabel(formatLoadTime(ms));
        return;
      }
      tries += 1;
      if (tries < 40) window.setTimeout(tick, 50);
    };

    if (document.readyState === "complete") tick();
    else window.addEventListener("load", tick, { once: true });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <p
      className="shrink-0 text-xs tabular-nums text-muted"
      aria-live="polite"
    >
      {loadLabel ? (
        <span title="Page load time">{loadLabel}</span>
      ) : (
        <span className="text-subtle">…</span>
      )}
      <span aria-hidden className="mx-1.5 text-subtle">
        ·
      </span>
      <span>{SITE.availability}</span>
    </p>
  );
}

export function BottomBar() {
  return (
    <footer className="w-full shrink-0 bg-background">
      <div className="flex h-9 w-full items-center justify-between gap-4 px-5 md:px-8 lg:px-10">
        <nav aria-label="Elsewhere" className="flex items-center gap-2">
          {SITE.links.map((link) => {
            const className =
              "flex size-6 items-center justify-center opacity-90 transition-opacity duration-[var(--duration-default)] hover:opacity-100";

            if (isExternal(link.href)) {
              return (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className={className}
                >
                  <SocialIcon id={link.id} />
                </a>
              );
            }

            return (
              <Link
                key={link.id}
                href={link.href}
                aria-label={link.label}
                className={className}
              >
                <SocialIcon id={link.id} />
              </Link>
            );
          })}
        </nav>

        <BottomStatus />
      </div>
    </footer>
  );
}
