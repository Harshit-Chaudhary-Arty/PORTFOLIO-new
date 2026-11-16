import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { HOME_TABS } from "@/lib/sections";

export const metadata: Metadata = {
  title: "Overview",
  description: "Studio overview — freelance graphic design and video.",
};

export default function OverviewPage() {
  return (
    <AppShell tabs={HOME_TABS} activeTabId="overview">
      <main className="mx-auto w-full max-w-2xl px-5 pt-[var(--shell-pad-top)] pb-16 md:px-10">
        <h1 className="text-title font-normal tracking-tight text-foreground">
          Overview
        </h1>
        <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted">
          <p>
            A freelance studio focused on graphic design, apparel, brand
            systems, and video — work that stays clear, structured, and
            intentional.
          </p>
          <p>
            Explore selected projects under Design, or learn more{" "}
            <Link
              href="/about"
              className="text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              about the practice
            </Link>{" "}
            and{" "}
            <Link
              href="/contact"
              className="text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              get in touch
            </Link>
            .
          </p>
        </div>
      </main>
    </AppShell>
  );
}
