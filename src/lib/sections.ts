export const HOME_TABS = [
  { id: "about", label: "About", href: "/about" },
  { id: "contact", label: "Contact", href: "/contact" },
] as const;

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
    id: "home",
    label: "Home",
    href: "/about",
    tabs: HOME_TABS,
  },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export type SectionTab = { id: string; label: string; href?: string };

export function sectionHref(id: SectionId) {
  return SECTIONS.find((section) => section.id === id)?.href ?? "/";
}

export function tabsForSection(id: SectionId): readonly SectionTab[] {
  const section = SECTIONS.find((item) => item.id === id);
  if (section && "tabs" in section) return section.tabs;
  return [];
}

export function isSectionActive(
  section: (typeof SECTIONS)[number],
  pathname: string,
) {
  if (section.id === "home") {
    return (
      pathname.startsWith("/about") ||
      pathname.startsWith("/contact") ||
      pathname.startsWith("/personal")
    );
  }
  if (section.href === "/") return pathname === "/";
  return pathname.startsWith(section.href);
}
