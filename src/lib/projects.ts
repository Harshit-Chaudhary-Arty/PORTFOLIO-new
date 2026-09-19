import fs from "fs";
import path from "path";
import { projectSchema, type Project } from "@/lib/schemas/project";

const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");

function readProjectFile(filePath: string): Project {
  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = JSON.parse(raw);
  return projectSchema.parse(parsed);
}

export function getAllProjects(): Project[] {
  if (!fs.existsSync(PROJECTS_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(PROJECTS_DIR)
    .filter((file) => file.endsWith(".json"));

  return files
    .map((file) => readProjectFile(path.join(PROJECTS_DIR, file)))
    .sort((a, b) => a.order - b.order);
}

export function getFeaturedProjects(): Project[] {
  return getAllProjects().filter((project) => project.featured);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return getAllProjects().find((project) => project.slug === slug);
}

export function getAllProjectSlugs(): string[] {
  return getAllProjects().map((project) => project.slug);
}

export function getProjectsByCategory(category: string): Project[] {
  return getAllProjects()
    .filter((project) => project.category === category)
    .sort((a, b) => a.order - b.order);
}
