import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ImageGallery } from "@/components/ImageGallery";
import { TopBar } from "@/components/TopBar";
import { VideoPlayer } from "@/components/VideoPlayer";
import { getAllProjectSlugs, getProjectBySlug } from "@/lib/projects";

export const dynamic = "force-dynamic";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: "Project not found" };
  }

  return {
    title: project.title,
    description: project.description,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <TopBar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 md:px-10 md:py-16">
        <Link
          href="/"
          className="text-sm text-muted transition-colors hover:text-foreground"
        >
          ← Back
        </Link>

        <header className="mt-8">
          <p className="text-xs text-muted">
            {project.client} · {project.year}
          </p>
          <h1 className="mt-2 text-title font-normal tracking-tight text-foreground">
            {project.title}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {project.description}
          </p>
        </header>

        <div className="mt-10 overflow-hidden rounded-[2px] bg-card">
          <div className="relative aspect-[4/3] w-full">
            <Image
              src={project.cover}
              alt={project.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
        </div>

        {project.video && (
          <section className="mt-8">
            <VideoPlayer
              src={project.video}
              poster={project.cover}
              title={project.title}
            />
          </section>
        )}

        {project.gallery.length > 0 && (
          <section className="mt-8">
            <ImageGallery images={project.gallery} title={project.title} />
          </section>
        )}
      </main>
    </div>
  );
}
