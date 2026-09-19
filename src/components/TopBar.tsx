"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function TopBar() {
  const pathname = usePathname();

  return (
    <header className="chrome-glass topbar-glass flex h-14 shrink-0 items-center justify-between px-5 md:px-8 lg:px-10">
      <Link
        href="/"
        className={`text-sm tracking-tight transition-opacity hover:opacity-70 ${
          pathname === "/" ? "text-foreground" : "text-muted"
        }`}
      >
        Studio
      </Link>

      <nav>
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
