export const CATEGORIES = [
  { id: "visuals", label: "Visuals" },
  { id: "apparels", label: "Apparels" },
  { id: "logos", label: "Logos" },
  { id: "ads", label: "Ads" },
  { id: "videos", label: "Videos" },
  { id: "testimonials", label: "Testimonials" },
  { id: "experience", label: "Experience" },
  { id: "book", label: "Book" },
  { id: "support", label: "Support" },
  { id: "more", label: "More" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const categoryIds = CATEGORIES.map((c) => c.id);
