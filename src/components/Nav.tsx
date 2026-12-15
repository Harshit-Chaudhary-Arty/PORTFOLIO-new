"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/design", label: "Work" },
  { href: "/", label: "Overview" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6 md:px-12 lg:px-16">
        <Link
          href="/"
          className="text-name font-medium tracking-tight text-foreground"
        >
          Portfolio
        </Link>
        <ul className="flex items-center gap-6">
          {links.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/" || pathname.startsWith("/overview")
                : link.href === "/design"
                  ? pathname === "/design" || pathname.startsWith("/design/")
                  : pathname.startsWith(link.href);

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`text-sm transition-colors duration-[var(--duration-default)] ${
                    isActive
                      ? "text-foreground"
                      : "text-muted hover:text-foreground"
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
