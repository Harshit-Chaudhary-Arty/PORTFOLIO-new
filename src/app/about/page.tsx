import type { Metadata } from "next";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";

export const metadata: Metadata = {
  title: "About",
  description: "About the studio — freelance graphic design and video.",
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <TopBar />
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16 md:px-10 md:py-24">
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
    </div>
  );
}
