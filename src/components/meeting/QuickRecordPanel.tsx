"use client";

import { useState } from "react";
import { Mic, Loader2, Monitor, Play, Users, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuickRecord } from "@/lib/use-quick-record";
import { cn } from "@/lib/utils";
import type { CaptureMode } from "@/lib/audio-capture";
import { isTeamMode, type MeetingVisibility } from "@/lib/workspace";

type Props = {
  className?: string;
  projectId?: string | null;
  /** "hero": glasstijl voor op een gekleurde achtergrond (dashboard). */
  variant?: "default" | "hero";
};

const OPTIONS: { mode: CaptureMode; label: string; desc: string; icon: typeof Mic }[] = [
  {
    mode: "physical",
    label: "Fysieke meeting",
    desc: "Neemt op via je microfoon. Voor gesprekken in dezelfde ruimte.",
    icon: Mic,
  },
  {
    mode: "online",
    label: "Online meeting",
    desc: "Teams, Zoom of Meet: neemt het geluid van de call én je microfoon op.",
    icon: Monitor,
  },
];

/**
 * Meeting starten met één klik: kies fysiek of online, de opname loopt al
 * zodra de meetingpagina opent.
 */
export default function QuickRecordPanel({ className, projectId, variant = "default" }: Props) {
  const hero = variant === "hero";
  const [visibility, setVisibility] = useState<MeetingVisibility>("team");
  const { startRecording, openConflict, closeAndRetry, loading, error, conflict } =
    useQuickRecord(projectId, visibility);

  return (
    <div className={cn("space-y-3", className)}>
      {isTeamMode && (
        <div className="flex flex-wrap items-center gap-3">
          <div role="radiogroup" aria-label="Wie mag deze meeting zien?" className={cn("inline-flex rounded-xl p-1", hero ? "bg-white/10 ring-1 ring-inset ring-white/15" : "bg-gray-100/80")}>
            {(
              [
                { value: "team", label: "Team", icon: Users },
                { value: "private", label: "Privé", icon: Lock },
              ] as const
            ).map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={visibility === value}
                disabled={loading !== null}
                onClick={() => setVisibility(value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all",
                  visibility === value
                    ? "bg-white text-gray-900 shadow-card"
                    : hero
                      ? "text-white/75 hover:text-white"
                      : "text-gray-500 hover:text-gray-800",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
          <span className={cn("text-xs", hero ? "text-white/70" : "text-gray-500")}>
            {visibility === "team"
              ? "Je collega's zien deze meeting."
              : "Alleen jij ziet deze meeting. Je kunt ’m later delen met het team."}
          </span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {OPTIONS.map(({ mode, label, desc, icon: Icon }) => (
          <button
            key={mode}
            type="button"
            onClick={() => startRecording(mode)}
            disabled={loading !== null}
            className={cn(
              "group relative flex items-center gap-4 rounded-2xl border p-5 text-left transition-all duration-200",
              "hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0",
              hero
                ? "border-white/15 bg-white/10 text-white backdrop-blur-md hover:border-white/30 hover:bg-white/[0.16]"
                : "border-gray-200/80 bg-white shadow-card hover:border-indigo-200 hover:shadow-card-hover",
              loading === mode && (hero ? "border-white/40 bg-white/20" : "border-indigo-300 ring-4 ring-indigo-500/10"),
            )}
          >
            <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-md shadow-red-500/25 transition-transform duration-200 group-hover:scale-105">
              {loading === mode ? <Loader2 className="h-5 w-5 animate-spin" /> : <Icon className="h-5 w-5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn("block text-[15px] font-semibold", hero ? "text-white" : "text-gray-900")}>{label}</span>
              <span className={cn("mt-0.5 block text-sm leading-snug", hero ? "text-white/70" : "text-gray-500")}>{desc}</span>
            </span>
            <ArrowRight
              className={cn(
                "h-4 w-4 shrink-0 transition-all duration-200 group-hover:translate-x-0.5",
                hero ? "text-white/50 group-hover:text-white" : "text-gray-300 group-hover:text-indigo-500",
              )}
            />
          </button>
        ))}
      </div>

      {error && (
        <p className="whitespace-pre-wrap rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>
      )}

      {conflict && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
          <p className="font-medium text-amber-800">Er loopt al een opname: “{conflict.title}”.</p>
          <p className="mt-0.5 text-xs text-amber-700">Hervat die opname, of sluit ’m af om een nieuwe te starten.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={openConflict} disabled={loading !== null} className="gap-2">
              <Play className="h-4 w-4" />
              Opname hervatten
            </Button>
            <Button size="sm" onClick={closeAndRetry} disabled={loading !== null}>
              {loading ? "Bezig…" : "Afsluiten & nieuwe starten"}
            </Button>
          </div>
        </div>
      )}

      <p className={cn("text-xs", hero ? "text-white/60 [&_b]:text-white/90" : "text-gray-500")}>
        Online: kies in het venster het tabblad of scherm van de call en zet <b>Audio delen</b> aan. De titel
        wordt na afloop door AI bepaald.
      </p>
    </div>
  );
}
