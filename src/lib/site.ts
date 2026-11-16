export type SiteLinkId =
  | "instagram"
  | "x"
  | "linkedin"
  | "github"
  | "email";

/** Site chrome — edit links and the quiet status line here. */
export const SITE = {
  links: [
    {
      id: "instagram" as const,
      label: "Instagram",
      href: "https://instagram.com/",
    },
    {
      id: "x" as const,
      label: "X",
      href: "https://x.com/",
    },
    {
      id: "linkedin" as const,
      label: "LinkedIn",
      href: "https://linkedin.com/in/",
    },
    {
      id: "github" as const,
      label: "GitHub",
      href: "https://github.com/",
    },
    {
      id: "email" as const,
      label: "Email",
      href: "/contact",
    },
  ],
  /** Quiet tag next to load time on the bottom bar. */
  availability: "Available",
} as const;
