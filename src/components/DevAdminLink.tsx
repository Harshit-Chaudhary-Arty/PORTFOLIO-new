"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isDevAdminEnabled } from "@/lib/admin/dev-only";

export function DevAdminLink() {
  const pathname = usePathname();

  if (!isDevAdminEnabled()) return null;

  // Design work page owns its category-specific button
  if (pathname === "/design" || pathname === "/design/") return null;

  return (
    <Link
      href="/admin"
      className="fixed bottom-4 right-4 z-50 rounded-md border border-border bg-background px-3 py-1.5 text-xs text-muted transition-colors hover:border-foreground hover:text-foreground"
    >
      Edit projects
    </Link>
  );
}
