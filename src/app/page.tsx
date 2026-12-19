import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, actionItemScope, isPrivateMeeting, meetingScope } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import MainLayout from "@/components/layout/MainLayout";
import MeetingCard from "@/components/meeting/MeetingCard";
import DashboardClient from "./dashboard-client";
import { attachActionItemsToMeetings } from "@/lib/meeting-action-items";
import { Mic, FileText, CheckSquare } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const [recentMeetingsRaw, stats] = await Promise.all([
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

  return (
    <MainLayout title="Dashboard">
      <div className="mx-auto max-w-6xl px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-gray-500 first-letter:uppercase">{today}</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-gray-900 sm:text-[28px]">
            {greeting}
            {firstName ? `, ${firstName}` : ""}
          </h2>
        </div>

        {/* Stats */}
        <div className="mb-10 grid grid-cols-3 gap-2.5 sm:gap-4">
          <StatCard icon={<FileText className="h-[18px] w-[18px]" />} tone="bg-indigo-50 text-indigo-600" label="Totaal meetings" value={total} href="/meetings" />
          <StatCard icon={<Mic className="h-[18px] w-[18px]" />} tone="bg-emerald-50 text-emerald-600" label="Afgerond" value={completed} href="/meetings?status=completed" />
          <StatCard icon={<CheckSquare className="h-[18px] w-[18px]" />} tone="bg-amber-50 text-amber-600" label="Open acties" value={pendingActions} href="/acties" />
        </div>

        <DashboardClient
          recentMeetings={recentMeetings as any}
        />
      </div>
    </MainLayout>
  );
}

function StatCard({
  icon, label, value, tone, href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  tone: string;
  href: string;
}) {
  return (
    <Link href={href} className="group block">
      <div className="flex h-full items-start justify-between gap-3 rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-card transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-card-hover sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-medium leading-tight text-gray-500 sm:text-sm">{label}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-gray-900 sm:text-3xl">{value}</p>
        </div>
        <div className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg sm:flex ${tone}`}>
          {icon}
        </div>
      </div>
    </Link>
  );
}
