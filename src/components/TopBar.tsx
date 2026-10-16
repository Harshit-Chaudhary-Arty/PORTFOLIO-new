"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SECTIONS } from "@/lib/sections";

const pageLinks = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export type NavTab = { id: string; label: string };

type TopBarProps = {
  tabs?: readonly NavTab[];
  activeTabId?: string;
  onTabChange?: (id: string) => void;
};

const rowClass =
  "flex items-center gap-5 overflow-x-auto md:gap-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

function itemClass(isActive: boolean) {
  return `shrink-0 text-sm whitespace-nowrap transition-colors duration-[var(--duration-default)] ${
    isActive ? "text-foreground" : "text-muted hover:text-foreground"
  }`;
}

export function TopBar({ tabs = [], activeTabId, onTabChange }: TopBarProps) {
  const pathname = usePathname();
  const showTabs = Boolean(tabs.length > 0 && onTabChange);

  return (
    <header className="shrink-0 bg-background px-12 py-3 md:px-24 lg:px-40">
      <div className={`${rowClass} w-full`}>
        <nav className="flex items-center gap-5 md:gap-6" aria-label="Site">
          {SECTIONS.map((section) => {
            const isActive =
              section.href === "/"
                ? pathname === "/"
                : pathname.startsWith(section.href);

            return (
              <Link
                key={section.id}
                href={section.href}
                aria-current={isActive ? "page" : undefined}
                className={itemClass(isActive)}
              >
                {section.label}
              </Link>
            );
          })}
          {pageLinks.map((link) => {
            const isActive = pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={itemClass(isActive)}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto shrink-0">
          <ThemeToggle />
        </div>
      </div>

      {showTabs && (
        <div className={`${rowClass} mt-2`} role="tablist" aria-label="Categories">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;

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
  );
}
