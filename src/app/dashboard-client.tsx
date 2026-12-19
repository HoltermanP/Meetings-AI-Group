"use client";

import Link from "next/link";
import { ArrowRight, Mic } from "lucide-react";
import MeetingCard from "@/components/meeting/MeetingCard";
import QuickRecordPanel from "@/components/meeting/QuickRecordPanel";
import type { ComponentProps } from "react";

type Props = {
  recentMeetings: ComponentProps<typeof MeetingCard>["meeting"][];
};

export default function DashboardClient({ recentMeetings }: Props) {
  return (
    <>
      {/* Direct starten */}
      <section className="mb-10">
        <h2 className="mb-3 text-[15px] font-semibold text-gray-900">Start een meeting</h2>
        <QuickRecordPanel />
      </section>

      <div className="mb-4 flex items-end justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-gray-900">Recente meetings</h2>
        {recentMeetings.length > 0 && (
          <Link
            href="/meetings"
            className="group inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Alles bekijken
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {recentMeetings.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-gray-300 bg-white/60 p-8 text-center sm:p-12">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50">
            <Mic className="h-7 w-7 text-indigo-500" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Nog geen meetings</h3>
            <p className="mt-1 text-sm text-gray-500">Kies hierboven een fysieke of online meeting om te starten</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {recentMeetings.map((m) => (
            <MeetingCard key={m.id} meeting={m} />
          ))}
        </div>
      )}
    </>
  );
}
