"use client";

import { Mic } from "lucide-react";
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
      <div className="mb-8">
        <h2 className="mb-3 text-base font-semibold text-gray-900">Start een meeting</h2>
        <QuickRecordPanel />
      </div>

      <h2 className="mb-4 text-base font-semibold text-gray-900">Recente meetings</h2>

      {recentMeetings.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed border-gray-200 p-8 text-center sm:p-12">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50">
            <Mic className="h-8 w-8 text-indigo-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-700">Nog geen meetings</h3>
            <p className="mt-1 text-sm text-gray-400">Kies hierboven een fysieke of online meeting om te starten</p>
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
