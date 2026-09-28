"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SECTIONS } from "@/lib/sections";

const links = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function isSectionPath(pathname: string) {
  return (
    pathname === "/" ||
    pathname.startsWith("/tech") ||
    pathname.startsWith("/personal")
  );
}

export function TopBar() {
  const pathname = usePathname();
  const onWork = isSectionPath(pathname);

  return (
    <header className="chrome-glass topbar-glass flex h-14 shrink-0 items-center">
      {onWork && (
        <div className="hidden w-44 shrink-0 md:block lg:w-48" aria-hidden />
      )}

      <nav
        className={
          onWork
            ? "min-w-0 px-1.5 lg:px-2"
            : "min-w-0 px-5 md:px-8 lg:px-10"
        }
      >
        <ul className="flex items-center gap-0.5">
          {SECTIONS.map((section) => {
            const isActive =
              section.href === "/"
                ? pathname === "/"
                : pathname.startsWith(section.href);

            return (
              <li key={section.id}>
                <Link
                  href={section.href}
                  className={`top-tab block w-20 whitespace-nowrap rounded-lg px-1.5 py-2.5 text-center text-sm leading-tight transition-colors duration-[var(--duration-default)] ${
                    isActive
                      ? "rail-tab-active"
                      : "text-muted hover:bg-white/[0.04] hover:text-foreground"
                  }`}
                >
                  {section.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <nav className="ml-auto px-5 md:px-8 lg:px-10">
        <ul className="flex items-center gap-6 md:gap-8">
          {links.map((link) => {
            const isActive = pathname.startsWith(link.href);

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`text-sm transition-opacity duration-[var(--duration-default)] ${
                    isActive
                      ? "text-foreground"
                      : "text-subtle hover:text-muted"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
