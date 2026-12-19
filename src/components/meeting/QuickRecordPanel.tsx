"use client";

import { Mic, Loader2, Monitor, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuickRecord } from "@/lib/use-quick-record";
import { cn } from "@/lib/utils";
import type { CaptureMode } from "@/lib/audio-capture";

type Props = {
  className?: string;
  projectId?: string | null;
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
export default function QuickRecordPanel({ className, projectId }: Props) {
  const { startRecording, openConflict, closeAndRetry, loading, error, conflict } =
    useQuickRecord(projectId);

  return (
    <div className={cn("space-y-3", className)}>
      <div className="grid gap-3 sm:grid-cols-2">
        {OPTIONS.map(({ mode, label, desc, icon: Icon }) => (
          <button
            key={mode}
            type="button"
            onClick={() => startRecording(mode)}
            disabled={loading !== null}
            className={cn(
              "group flex items-start gap-4 rounded-2xl border-2 bg-white p-5 text-left transition-all",
              "border-gray-200 hover:border-indigo-400 hover:shadow-md disabled:cursor-wait disabled:opacity-70",
              loading === mode && "border-indigo-500",
            )}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-500 text-white shadow-sm transition-transform group-hover:scale-105">
              {loading === mode ? <Loader2 className="h-6 w-6 animate-spin" /> : <Icon className="h-6 w-6" />}
            </span>
            <span className="min-w-0">
              <span className="block text-base font-semibold text-gray-900">{label}</span>
              <span className="mt-0.5 block text-sm leading-snug text-gray-500">{desc}</span>
            </span>
          </button>
        ))}
      </div>

      {error && (
        <p className="whitespace-pre-wrap rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {conflict && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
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

      <p className="text-xs text-gray-500">
        Online: kies in het venster het tabblad of scherm van de call en zet <b>Audio delen</b> aan. De titel
        wordt na afloop door AI bepaald.
      </p>
    </div>
  );
}
