/**
 * Teamstand: alle toegelaten gebruikers delen één werkruimte (zie lib/auth.ts).
 * NEXT_PUBLIC_ zodat ook de browser weet dat er team/privé te kiezen valt.
 * WORKSPACE_MODE blijft (server-side) werken voor bestaande installaties.
 */
export const isTeamMode =
  process.env.NEXT_PUBLIC_WORKSPACE_MODE === "team" || process.env.WORKSPACE_MODE === "team";

export type MeetingVisibility = "team" | "private";
