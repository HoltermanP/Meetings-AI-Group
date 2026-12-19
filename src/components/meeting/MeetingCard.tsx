"use client";

import Link from "next/link";
import { formatDateTime, formatDuration, platformIcon } from "@/lib/utils";
import { Clock, Users, Folder, Briefcase, FileText, CheckSquare, Mic, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import CardCover from "@/components/visual/CardCover";

type Meeting = {
  id: string;
  title: string;
  status: string;
  platform: string | null;
  createdAt: string;
  duration: number | null;
  notes?: { summary: string | null } | null;
  actionItems?: { id: string; completed: boolean }[];
  participants?: { id: string; name: string }[];
  folder?: { id: string; name: string; color: string } | null;
  project?: { id: string; name: string; color: string } | null;
  transcript?: { id: string } | null;
  /** Teamstand: alleen zichtbaar voor de maker. */
  isPrivate?: boolean;
};

const statusConfig: Record<string, { label: string; dot: string; pill: string }> = {
  draft:      { label: "Concept",    dot: "bg-gray-400",                 pill: "bg-gray-100 text-gray-600" },
  recording:  { label: "Bezig",      dot: "bg-red-500 animate-pulse",    pill: "bg-red-50 text-red-700" },
  processing: { label: "Verwerking", dot: "bg-amber-500 animate-pulse",  pill: "bg-amber-50 text-amber-700" },
  completed:  { label: "Afgerond",   dot: "bg-emerald-500",              pill: "bg-emerald-50 text-emerald-700" },
  scheduled:  { label: "Gepland",    dot: "bg-indigo-500",               pill: "bg-indigo-50 text-indigo-700" },
};

export default function MeetingCard({ meeting }: { meeting: Meeting }) {
  const totalItems = meeting.actionItems?.length || 0;
  const doneItems = meeting.actionItems?.filter((i) => i.completed).length || 0;
  const pendingItems = totalItems - doneItems;
  const cfg = statusConfig[meeting.status] ?? { label: meeting.status, dot: "bg-gray-400", pill: "bg-gray-100 text-gray-600" };

  return (
    <Link href={`/meetings/${meeting.id}`} className="group block">
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-card transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-card-hover">
        {/* Cover met geluidsgolf in projectkleur */}
        <div className="relative">
          <CardCover id={meeting.id} color={meeting.project?.color} />
          <div className="absolute right-3 top-3 flex items-center gap-1.5">
            {meeting.isPrivate && (
              <span
                title="Privé: alleen jij ziet deze meeting"
                className="flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[11px] font-medium text-amber-800 shadow-sm backdrop-blur"
              >
                <Lock className="h-3 w-3" />
                Privé
              </span>
            )}
            <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-gray-700 shadow-sm backdrop-blur">
              <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
              {cfg.label}
            </span>
          </div>
          <span className="absolute -bottom-5 left-5 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg shadow-card-hover ring-4 ring-white">
            {platformIcon(meeting.platform)}
          </span>
        </div>

        <div className="flex flex-1 flex-col px-5 pb-5 pt-8">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight text-gray-900 transition-colors group-hover:text-indigo-700">
          {meeting.title}
        </h3>

        {/* Summary */}
        {meeting.notes?.summary ? (
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-gray-500">
            {meeting.notes.summary}
          </p>
        ) : (
          <p className="mt-2 text-[13px] italic text-gray-400">
            {meeting.status === "scheduled" ? "Gepland — nog geen opname" :
             meeting.transcript ? "Notities nog niet gegenereerd" : "Nog geen transcript"}
          </p>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Bottom metadata */}
        <div className="mt-5 space-y-3">
          {/* Tags row */}
          {(meeting.project || meeting.folder) && (
            <div className="flex flex-wrap gap-1.5">
              {meeting.project && (
                <span
                  className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                  style={{ backgroundColor: meeting.project.color + "18", color: meeting.project.color }}
                >
                  <Briefcase className="h-3 w-3" />
                  {meeting.project.name}
                </span>
              )}
              {meeting.folder && (
                <span
                  className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                  style={{ backgroundColor: meeting.folder.color + "18", color: meeting.folder.color }}
                >
                  <Folder className="h-3 w-3" />
                  {meeting.folder.name}
                </span>
              )}
            </div>
          )}

          {/* Stats row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-gray-100 pt-3 text-xs text-gray-500">
            <span>{formatDateTime(meeting.createdAt)}</span>
            {meeting.duration && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDuration(meeting.duration)}
              </span>
            )}
            {(meeting.participants?.length || 0) > 0 && (
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                {meeting.participants?.length}
              </span>
            )}
            {meeting.transcript && (
              <span className="flex items-center gap-1 text-indigo-600">
                <FileText className="h-3 w-3" />
                Transcript
              </span>
            )}
            {pendingItems > 0 && (
              <span className="flex items-center gap-1 font-medium text-amber-600">
                <CheckSquare className="h-3 w-3" />
                {pendingItems} open
              </span>
            )}
          </div>
        </div>
        </div>
      </div>
    </Link>
  );
}
