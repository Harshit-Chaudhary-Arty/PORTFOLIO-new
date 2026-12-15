export const HOME_TABS = [
  { id: "overview", label: "Overview", href: "/" },
  { id: "about", label: "About", href: "/about" },
  { id: "contact", label: "Contact", href: "/contact" },
] as const;

export const TECH_TABS = [
  { id: "tech-stack", label: "Tech stack" },
  { id: "projects", label: "Projects" },
  { id: "experiments", label: "Experiments" },
] as const;

export type TechTabId = (typeof TECH_TABS)[number]["id"];

export const SECTIONS = [
  {
    id: "home",
    label: "Home",
    href: "/",
    tabs: HOME_TABS,
  },
  {
    id: "design",
    label: "Design",
    href: "/design",
  },
  {
    id: "tech",
    label: "Tech",
    href: "/tech",
    tabs: TECH_TABS,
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
      pathname === "/" ||
      pathname.startsWith("/overview") ||
      pathname.startsWith("/about") ||
      pathname.startsWith("/contact") ||
      pathname.startsWith("/personal")
    );
  }
  if (section.id === "design") {
    return (
      pathname === "/design" ||
      pathname.startsWith("/design/") ||
      pathname.startsWith("/work")
    );
  }
  return pathname.startsWith(section.href);
}
