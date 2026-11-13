import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { HOME_TABS } from "@/lib/sections";

export const metadata: Metadata = {
  title: "About",
  description: "About the studio — freelance graphic design and video.",
};

export default function AboutPage() {
  return (
    <AppShell tabs={HOME_TABS} activeTabId="about">
      <main className="mx-auto w-full max-w-2xl px-5 pt-[var(--shell-pad-top)] pb-16 md:px-10">
        <h1 className="text-title font-normal tracking-tight text-foreground">
          About
        </h1>
        <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted">
          <p>
            I&apos;m a freelance graphic designer and video creator working with
            brands, studios, and editorial clients. My work spans brand identity,
            motion design, and visual storytelling.
          </p>
          <p>
            Every project is approached with structure and clarity — polished
            deliverables, consistent systems, and intuitive experiences that feel
            intentional from first glance to final frame.
          </p>
          <p>
            Available for freelance collaborations.{" "}
            <Link
              href="/contact"
              className="text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              Get in touch
            </Link>{" "}
            to discuss your project.
          </p>
        </div>
      </main>
    </AppShell>
  );
}
