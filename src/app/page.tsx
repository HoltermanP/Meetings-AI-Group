import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, actionItemScope, isPrivateMeeting, meetingScope } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import MainLayout from "@/components/layout/MainLayout";
import { formatDate } from "@/lib/utils";
import DashboardClient from "./dashboard-client";
import { attachActionItemsToMeetings } from "@/lib/meeting-action-items";
import HeroArt from "@/components/visual/HeroArt";
import HeroBackground from "@/components/visual/HeroBackground";
import QuickRecordPanel from "@/components/meeting/QuickRecordPanel";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const [recentMeetingsRaw, stats, openActions] = await Promise.all([
    prisma.meeting.findMany({
      where: { ...meetingScope(session), status: { not: "scheduled" } },
      include: {
        notes: { select: { summary: true } },
        participants: { select: { id: true, name: true } },
        folder: true,
        project: true,
        transcript: { select: { id: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    Promise.all([
      prisma.meeting.count({ where: meetingScope(session) }),
      prisma.meeting.count({ where: { ...meetingScope(session), status: "completed" } }),
      prisma.actionItem.count({
        where: {
          completed: false,
          ...actionItemScope(session),
        },
      }),
    ]),
    prisma.actionItem.findMany({
      where: { completed: false, ...actionItemScope(session) },
      select: {
        id: true,
        title: true,
        assignee: true,
        dueDate: true,
        meeting: { select: { id: true, title: true } },
        project: { select: { id: true, name: true, color: true } },
      },
      orderBy: [{ dueDate: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }],
      take: 6,
    }),
  ]);

  const recentMeetings = (await attachActionItemsToMeetings(recentMeetingsRaw)).map((m) => ({
    ...m,
    isPrivate: isPrivateMeeting(session, m.userId),
  }));

  const [total, completed, pendingActions] = stats;

  const firstName = session.user.name?.split(" ")[0];
  const hour = Number(
    new Intl.DateTimeFormat("nl-NL", { hour: "numeric", hour12: false, timeZone: "Europe/Amsterdam" }).format(new Date()),
  );
  const greeting = hour < 6 ? "Goedenacht" : hour < 12 ? "Goedemorgen" : hour < 18 ? "Goedemiddag" : "Goedenavond";
  const today = new Intl.DateTimeFormat("nl-NL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Europe/Amsterdam",
  }).format(new Date());

  const nowTs = Date.now();

  return (
    <MainLayout title="Dashboard">
      <div className="mx-auto max-w-[1600px] px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-8">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_380px]">
          {/* Hoofdkolom */}
          <div className="min-w-0 space-y-8">
            <section className="relative overflow-hidden rounded-2xl border border-gray-200/80 shadow-card">
              <HeroBackground />
              <div className="relative p-5 sm:p-7">
                <div className="flex items-center justify-between gap-6">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-500 first-letter:uppercase">{today}</p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight text-gray-900 sm:text-[28px]">
                      {greeting}
                      {firstName ? `, ${firstName}` : ""}
                    </h2>
                    <p className="mt-1.5 text-[15px] text-gray-500">Start een meeting; transcript, verslag en acties volgen vanzelf.</p>
                  </div>
                  <HeroArt className="-my-4 hidden h-auto w-[240px] shrink-0 md:block" />
                </div>
                <QuickRecordPanel className="mt-5" />
              </div>
            </section>

            <DashboardClient recentMeetings={recentMeetings as any} />
          </div>

          {/* Zijkolom */}
          <aside className="space-y-6">
            <div className="grid grid-cols-3 gap-3 xl:grid-cols-1">
              <StatRow label="Meetings" value={total} href="/meetings" />
              <StatRow label="Afgerond" value={completed} href="/meetings?status=completed" />
              <StatRow label="Open acties" value={pendingActions} href="/acties" />
            </div>

            <section className="rounded-2xl border border-gray-200/80 bg-white shadow-card">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <h2 className="text-[15px] font-semibold text-gray-900">Open acties</h2>
                <Link href="/acties" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                  Alles
                </Link>
              </div>
              {openActions.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-gray-500">Geen open acties. Lekker bezig.</p>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {openActions.map((a) => {
                    const overdue = a.dueDate && a.dueDate.getTime() < nowTs;
                    return (
                      <li key={a.id}>
                        <Link
                          href={a.meeting ? `/meetings/${a.meeting.id}` : "/acties"}
                          className="flex gap-3 px-5 py-3.5 transition-colors hover:bg-gray-50"
                        >
                          <span className="mt-0.5 h-4 w-4 shrink-0 rounded-[5px] border-[1.5px] border-gray-300" />
                          <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 text-sm text-gray-800">{a.title}</span>
                            <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500">
                              {a.project && (
                                <span className="inline-flex items-center gap-1">
                                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: a.project.color }} />
                                  {a.project.name}
                                </span>
                              )}
                              {a.assignee && <span>{a.assignee}</span>}
                              {a.dueDate && (
                                <span className={overdue ? "font-medium text-red-600" : undefined}>
                                  {formatDate(a.dueDate)}
                                </span>
                              )}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </div>
    </MainLayout>
  );
}

function StatRow({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link
      href={href}
      className="flex flex-col justify-between gap-1 rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-card transition-colors hover:border-gray-300 xl:flex-row xl:items-center"
    >
      <span className="text-xs font-medium text-gray-500 xl:text-sm">{label}</span>
      <span className="text-xl font-semibold tabular-nums tracking-tight text-gray-900">{value}</span>
    </Link>
  );
}
