import { NextResponse } from "next/server";
import { auth, isTeamMode } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatFallbackMeetingTitle } from "@/lib/meeting-recording";

/**
 * Eén-klik opname: maakt een nieuwe meeting aan (titel = datum/tijd, na
 * transcriptie vervangen door een AI-titel). Loopt er al een opname, dan 409.
 *
 * Body (optioneel): { mode: "physical" | "online", projectId?: string,
 *                    visibility?: "team" | "private" }  (visibility alleen in teamstand)
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Niet ingelogd" }, { status: 401 });
  }
  const userId = session.user.id;

  const body = (await req.json().catch(() => ({}))) as {
    mode?: unknown;
    projectId?: unknown;
    visibility?: unknown;
  };
  const mode = body.mode === "online" ? "online" : "physical";
  const isPrivate = isTeamMode && body.visibility === "private";

  // In teamstand kunnen collega's tegelijk opnemen: geen blokkade op andermans opname.
  const inProgress = isTeamMode
    ? null
    : await prisma.meeting.findFirst({
        where: { userId, status: "recording" },
        select: { id: true, title: true },
      });
  if (inProgress) {
    return NextResponse.json(
      { error: "Er loopt al een opname", meetingId: inProgress.id, title: inProgress.title },
      { status: 409 },
    );
  }

  let projectId: string | undefined;
  if (typeof body.projectId === "string" && body.projectId) {
    const project = await prisma.project.findFirst({
      where: { id: body.projectId, userId },
      select: { id: true },
    });
    projectId = project?.id;
  }

  const title = formatFallbackMeetingTitle(new Date());
  const meeting = await prisma.meeting.create({
    data: {
      // Privé: eigendom van de persoon zelf; team: van de gedeelde werkruimte.
      userId: isPrivate ? session.user.personalId : userId,
      title,
      status: "draft",
      platform: mode === "online" ? "online" : "other",
      ...(projectId ? { projectId } : {}),
    },
    select: { id: true, title: true },
  });

  return NextResponse.json({ meetingId: meeting.id, title: meeting.title, mode, isPrivate });
}
