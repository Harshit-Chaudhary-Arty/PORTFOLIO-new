"use client";

import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/schemas/project";

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const aspectClass =
    project.type === "video" ? "aspect-video" : "aspect-[4/3]";

  return (
    <Link href={`/work/${project.slug}`} className="group block">
      <article className="overflow-hidden rounded-[2px] bg-surface">
        <div className={`relative overflow-hidden ${aspectClass}`}>
          <Image
            src={project.cover}
            alt={project.title}
            fill
            className="object-cover transition-transform duration-300 ease-[var(--ease-default)] group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
        <div className="p-4 md:p-6">
          <h2 className="text-sm text-foreground">
            {project.title}
          </h2>
          <p className="mt-1 text-xs text-muted">
            {project.client} · {project.year}
          </p>
          {project.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border px-2 py-0.5 text-xs text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
}
