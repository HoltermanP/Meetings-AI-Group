/**
 * Huisstijl per omgeving, gekozen via NEXT_PUBLIC_BRAND (wordt bij de build ingebakken).
 * - default: MeetingAI (persoonlijke omgeving)
 * - vector:  VECTOR Engineering (bedrijfsomgeving)
 */
export type BrandId = "default" | "vector";

export type Brand = {
  id: BrandId;
  /** Naam van de app zoals in titel en zijbalk. */
  appName: string;
  /** Organisatie (leeg voor de persoonlijke omgeving). */
  orgName: string | null;
  title: string;
  description: string;
  favicon: string;
};

const BRANDS: Record<BrandId, Brand> = {
  default: {
    id: "default",
    appName: "MeetingAI",
    orgName: null,
    title: "MeetingAI - AI-Powered Meeting Notes",
    description: "Record, transcribe and get AI-powered notes for all your meetings",
    favicon: "/favicon.ico",
  },
  vector: {
    id: "vector",
    appName: "Meetings",
    orgName: "VECTOR Engineering",
    title: "Meetings | VECTOR Engineering",
    description: "Meetings opnemen, transcriberen en verslagen maken — VECTOR Engineering",
    favicon: "/brands/vector/favicon.svg",
  },
};

export const brand: Brand = BRANDS[process.env.NEXT_PUBLIC_BRAND === "vector" ? "vector" : "default"];
