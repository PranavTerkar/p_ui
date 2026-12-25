export const sections = [
  { id: "events", label: "Events" },
  { id: "endpoints", label: "Endpoints" },
  { id: "settings", label: "Settings" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

export const sectionPath = (id: SectionId) => `/dashboard/${id}`;

export const isSectionId = (value: string | undefined): value is SectionId =>
  sections.some((section) => section.id === value);
