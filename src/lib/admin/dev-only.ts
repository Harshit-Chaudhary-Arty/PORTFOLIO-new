export function isDevAdminEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}

export function assertDevAdmin(): void {
  if (!isDevAdminEnabled()) {
    throw new Error("Admin is only available in local development mode.");
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
