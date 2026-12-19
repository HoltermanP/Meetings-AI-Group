import { auth as clerkAuth, currentUser } from "@clerk/nextjs/server";
import type { User } from "@prisma/client";
import { prisma } from "./prisma";
import { isEmailAllowed } from "./access";
import { cache } from "react";
import { Prisma } from "@prisma/client";

/** Unieke-sleutelbotsing: een gelijktijdig verzoek heeft de rij net aangemaakt. */
function isUniqueViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

/**
 * Prisma-user gekoppeld aan de huidige Clerk-sessie (aanmaken of mergen op e-mail).
 * Geeft null als het e-mailadres niet op de toegangslijst staat (ALLOWED_EMAILS).
 */
export const getSessionUser = cache(async (): Promise<User | null> => {
  try {
    return await resolveSessionUser();
  } catch (e) {
    // Eerste bezoek: layout en pagina maken de gebruiker tegelijk aan. Opnieuw opzoeken.
    if (isUniqueViolation(e)) return resolveSessionUser();
    throw e;
  }
});

async function resolveSessionUser(): Promise<User | null> {
  const { userId } = await clerkAuth();
  if (!userId) return null;

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (user) return isEmailAllowed(user.email) ? user : null;

  const cu = await currentUser();
  if (!cu) return null;

  const primaryEmail =
    cu.emailAddresses.find((e) => e.id === cu.primaryEmailAddressId)?.emailAddress ??
    cu.emailAddresses[0]?.emailAddress;
  if (!primaryEmail) return null;
  if (!isEmailAllowed(primaryEmail)) return null;

  const existingByEmail = await prisma.user.findUnique({
    where: { email: primaryEmail },
  });
  if (existingByEmail) {
    return prisma.user.update({
      where: { id: existingByEmail.id },
      data: {
        clerkId: userId,
        image: cu.imageUrl ?? existingByEmail.image,
        name:
          [cu.firstName, cu.lastName].filter(Boolean).join(" ") ||
          existingByEmail.name ||
          cu.username ||
          null,
      },
    });
  }

  const name =
    [cu.firstName, cu.lastName].filter(Boolean).join(" ") || cu.username || null;

  return prisma.user.create({
    data: {
      clerkId: userId,
      email: primaryEmail,
      name,
      image: cu.imageUrl ?? null,
    },
  });
}

export type AppSession = {
  user: {
    id: string;
    email: string;
    name: string | null;
    image: string | null;
  };
};

/**
 * Teamstand (WORKSPACE_MODE=team): alle toegelaten gebruikers werken in één gedeelde
 * werkruimte en zien elkaars meetings, projecten, medewerkers en templates.
 * Technisch: alle data hangt aan één werkruimte-gebruiker; ieder logt in met een
 * eigen account (naam/e-mail blijven persoonlijk). Gebruik dit alleen in een eigen
 * installatie met eigen database en een toegangslijst (ALLOWED_EMAILS).
 */
export const isTeamMode = process.env.WORKSPACE_MODE === "team";
const TEAM_WORKSPACE_EMAIL = "werkruimte@team.local";

let teamWorkspaceId: string | null = null;
async function getTeamWorkspaceId(): Promise<string> {
  if (teamWorkspaceId) return teamWorkspaceId;
  const upsert = () =>
    prisma.user.upsert({
      where: { email: TEAM_WORKSPACE_EMAIL },
      update: {},
      create: { email: TEAM_WORKSPACE_EMAIL, name: process.env.WORKSPACE_NAME?.trim() || "Team" },
      select: { id: true },
    });
  const ws = await upsert().catch((e) => {
    if (isUniqueViolation(e)) return upsert(); // gelijktijdig aangemaakt
    throw e;
  });
  teamWorkspaceId = ws.id;
  return ws.id;
}

/** Zelfde vorm als voorheen (NextAuth), zodat API-routes minimaal wijzigen. */
export async function auth(): Promise<AppSession | null> {
  const user = await getSessionUser();
  if (!user) return null;
  return {
    user: {
      // In teamstand is het data-eigenaarschap de gedeelde werkruimte.
      id: isTeamMode ? await getTeamWorkspaceId() : user.id,
      email: user.email,
      name: user.name,
      image: user.image,
    },
  };
}
