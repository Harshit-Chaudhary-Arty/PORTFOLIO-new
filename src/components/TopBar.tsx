"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { isSectionActive, SECTIONS } from "@/lib/sections";

export type NavTab = { id: string; label: string; href?: string };

type TopBarProps = {
  tabs?: readonly NavTab[];
  activeTabId?: string;
  onTabChange?: (id: string) => void;
};

function itemClass(isActive: boolean) {
  return `text-sm whitespace-nowrap transition-colors duration-[var(--duration-default)] ${
    isActive ? "text-foreground" : "text-muted hover:text-foreground"
  }`;
}

export function TopBar({ tabs = [], activeTabId, onTabChange }: TopBarProps) {
  const pathname = usePathname();
  const showTabs = tabs.length > 0;

  function renderTab(tab: NavTab) {
    const isActive = tab.id === activeTabId;

    if (tab.href) {
      return (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={isActive ? "page" : undefined}
          className={`text-left ${itemClass(isActive)}`}
        >
          {tab.label}
        </Link>
      );
    }

    return (
      <button
        key={tab.id}
        type="button"
        role="tab"
        aria-selected={isActive}
        onClick={() => onTabChange?.(tab.id)}
        className={`text-left ${itemClass(isActive)}`}
      >
        {tab.label}
      </button>
    );
  }

  return (
    <>
      {/* Mobile: compact horizontal bars */}
      <header className="shrink-0 border-b border-border bg-background md:hidden">
        <div className="flex items-center gap-5 overflow-x-auto px-5 py-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <nav className="flex items-center gap-5" aria-label="Site">
            {SECTIONS.map((section) => {
              const active = isSectionActive(section, pathname);

              return (
                <Link
                  key={section.id}
                  href={section.href}
                  aria-current={active ? "page" : undefined}
                  className={itemClass(active)}
                >
                  {section.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto shrink-0">
            <ThemeToggle />
          </div>
        </div>

        {showTabs && (
          <div
            className="flex items-center gap-5 overflow-x-auto border-t border-border px-5 py-2.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="Categories"
          >
            {tabs.map((tab) => {
              const isActive = tab.id === activeTabId;

              if (tab.href) {
                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    aria-current={isActive ? "page" : undefined}
                    className={itemClass(isActive)}
                  >
                    {tab.label}
                  </Link>
                );
              }

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onTabChange?.(tab.id)}
                  className={itemClass(isActive)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Desktop: dual vertical sidebars on a fixed grid */}
      <aside
        className={`hidden h-full shrink-0 md:grid ${
          showTabs
            ? "grid-cols-[var(--nav-primary)_var(--nav-secondary)]"
            : "grid-cols-[var(--nav-primary)]"
        }`}
        style={
          {
            "--nav-primary": "10rem",
            "--nav-secondary": "10rem",
          } as CSSProperties
        }
        aria-label="Navigation"
      >
        <div className="flex h-full flex-col pb-6 pl-6 pr-4 pt-[var(--shell-pad-top)] lg:pl-8">
          <nav className="flex flex-col gap-2.5" aria-label="Site">
            {SECTIONS.map((section) => {
              const active = isSectionActive(section, pathname);

              return (
                <Link
                  key={section.id}
                  href={section.href}
                  aria-current={active ? "page" : undefined}
                  className={itemClass(active)}
                >
                  {section.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto pt-8">
            <ThemeToggle />
          </div>
        </div>

        {showTabs ? (
          <div className="flex h-full flex-col pb-6 pr-4 pl-2 pt-[var(--shell-pad-top)]">
            <div
              className="flex flex-col gap-2.5 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="tablist"
              aria-label="Categories"
            >
              {tabs.map(renderTab)}
            </div>
          </div>
        ) : null}
      </aside>
    </>
  );
}
