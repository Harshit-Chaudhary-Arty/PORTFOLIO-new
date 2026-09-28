export const SECTIONS = [
  {
    id: "design",
    label: "Design",
    href: "/",
  },
  {
    id: "tech",
    label: "Tech",
    href: "/tech",
    tabs: [
      { id: "tech-stack", label: "Tech stack" },
      { id: "projects", label: "Projects" },
      { id: "experiments", label: "Experiments" },
    ],
  },
  {
    id: "personal",
    label: "Personal",
    href: "/personal",
    tabs: [
      { id: "journal", label: "Journal" },
      { id: "photos", label: "Photos" },
      { id: "notes", label: "Notes" },
    ],
  },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export type SectionTab = { id: string; label: string };

export function sectionHref(id: SectionId) {
  return SECTIONS.find((section) => section.id === id)?.href ?? "/";
}

export function tabsForSection(id: SectionId): readonly SectionTab[] {
  const section = SECTIONS.find((item) => item.id === id);
  if (section && "tabs" in section) return section.tabs;
  return [];
}
