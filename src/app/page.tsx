import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, actionItemScope, isPrivateMeeting, meetingScope } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import MainLayout from "@/components/layout/MainLayout";
import MeetingCard from "@/components/meeting/MeetingCard";
import DashboardClient from "./dashboard-client";
import { attachActionItemsToMeetings } from "@/lib/meeting-action-items";
import HeroArt from "@/components/visual/HeroArt";
import HeroBackground from "@/components/visual/HeroBackground";
import QuickRecordPanel from "@/components/meeting/QuickRecordPanel";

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
        {/* Hero */}
        <section className="relative mb-10 overflow-hidden rounded-3xl text-white shadow-pop">
          <HeroBackground />

          <div className="relative grid items-center gap-6 px-6 pt-7 sm:px-8 sm:pt-9 lg:grid-cols-[1fr_360px]">
            <div className="pb-2">
              <p className="text-sm font-medium text-white/70 first-letter:uppercase">{today}</p>
              <h2 className="mt-1.5 text-3xl font-semibold tracking-tight sm:text-4xl">
                {greeting}
                {firstName ? `, ${firstName}` : ""}
              </h2>
              <p className="mt-2 max-w-md text-[15px] leading-relaxed text-white/75">
                Neem je meeting op en krijg direct een transcript, samenvatting en actiepunten.
              </p>

              <div className="mt-6 grid max-w-lg grid-cols-3 gap-2.5">
                <HeroStat label="Meetings" value={total} href="/meetings" />
                <HeroStat label="Afgerond" value={completed} href="/meetings?status=completed" />
                <HeroStat label="Open acties" value={pendingActions} href="/acties" />
              </div>
            </div>
            <HeroArt className="hidden h-auto w-full text-indigo-600 lg:block" />
          </div>

          <div className="relative mt-6 border-t border-white/10 bg-black/10 px-4 py-4 backdrop-blur-sm sm:px-6 sm:py-5">
            <QuickRecordPanel variant="hero" />
          </div>
        </section>

        <DashboardClient
          recentMeetings={recentMeetings as any}
        />
      </div>
    </MainLayout>
  );
}

function HeroStat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link
      href={href}
      className="group rounded-2xl bg-white/10 px-3.5 py-3 ring-1 ring-inset ring-white/15 backdrop-blur-md transition-colors hover:bg-white/15"
    >
      <p className="text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-0.5 text-xs font-medium text-white/70">{label}</p>
    </Link>
  );
}
