"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  acquireCapture,
  captureErrorMessage,
  releaseCapture,
  setPendingCapture,
  type Capture,
  type CaptureMode,
} from "@/lib/audio-capture";
import { isTeamMode, type MeetingVisibility } from "@/lib/workspace";

type QuickStartResponse = {
  meetingId?: string;
  title?: string;
  error?: string;
};

export type RecordConflict = { meetingId: string; title: string };

/**
 * Eén-klik opname. Volgorde is belangrijk:
 * 1. direct in de klik toegang vragen tot microfoon (en bij online: scherm/tab-audio),
 *    want browsers staan schermdelen alleen toe vlak na een klik;
 * 2. meeting aanmaken via /api/record/quick-start;
 * 3. de lopende opname doorgeven aan de meetingpagina, die meteen opneemt.
 *
 * Loopt er al een opname, dan komt die terug als `conflict`.
 */
export function useQuickRecord(projectId?: string | null, visibility: MeetingVisibility = "team") {
  const router = useRouter();
  const [loading, setLoading] = useState<CaptureMode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState<(RecordConflict & { mode: CaptureMode }) | null>(null);

  const run = useCallback(
    async (mode: CaptureMode, preAcquired?: Capture) => {
      let capture = preAcquired;
      if (!capture) {
        try {
          capture = await acquireCapture(mode);
        } catch (err) {
          setError(captureErrorMessage(err));
          setLoading(null);
          return;
        }
      }

      try {
        const res = await fetch("/api/record/quick-start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode,
            ...(projectId ? { projectId } : {}),
            ...(isTeamMode ? { visibility } : {}),
          }),
        });
        const data = (await res.json()) as QuickStartResponse;

        if (res.status === 409 && data.meetingId) {
          releaseCapture(capture);
          setConflict({ meetingId: data.meetingId, title: data.title || "Lopende opname", mode });
          setLoading(null);
          return;
        }
        if (!res.ok || !data.meetingId) {
          releaseCapture(capture);
          setError(data.error || "Opname starten mislukt");
          setLoading(null);
          return;
        }

        setPendingCapture(data.meetingId, capture);
        // loading blijft staan: de pagina navigeert weg.
        router.push(`/meetings/${data.meetingId}`);
      } catch {
        releaseCapture(capture);
        setError("Kon geen verbinding maken met de server.");
        setLoading(null);
      }
    },
    [projectId, visibility, router],
  );

  const startRecording = useCallback(
    (mode: CaptureMode) => {
      if (loading) return;
      setError(null);
      setConflict(null);
      setLoading(mode);
      void run(mode);
    },
    [loading, run],
  );

  /** Open de lopende opname zonder opnieuw te starten. */
  const openConflict = useCallback(() => {
    if (conflict) router.push(`/meetings/${conflict.meetingId}`);
  }, [conflict, router]);

  /** Sluit lopende opnames af en start meteen een nieuwe (zelfde modus). */
  const closeAndRetry = useCallback(async () => {
    if (loading || !conflict) return;
    const mode = conflict.mode;
    setError(null);
    setLoading(mode);
    // Eerst toegang vragen (binnen de klik), dan pas afsluiten + nieuwe meeting.
    let capture;
    try {
      capture = await acquireCapture(mode);
    } catch (err) {
      setError(captureErrorMessage(err));
      setLoading(null);
      return;
    }
    try {
      const res = await fetch("/api/meetings/close-recording", { method: "POST" });
      if (!res.ok) throw new Error();
    } catch {
      releaseCapture(capture);
      setError("Lopende opname afsluiten mislukt.");
      setLoading(null);
      return;
    }
    setConflict(null);
    await run(mode, capture);
  }, [conflict, loading, run]);

  return { startRecording, openConflict, closeAndRetry, loading, error, conflict };
}
