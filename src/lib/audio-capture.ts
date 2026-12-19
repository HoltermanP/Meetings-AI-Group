"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * physical = alleen microfoon (iedereen in dezelfde ruimte).
 * online   = geluid van de call (tab/scherm-audio) + eigen microfoon, gemengd.
 */
export type CaptureMode = "physical" | "online";

export type Capture = {
  mode: CaptureMode;
  /** De stream die wordt opgenomen (bij online: mix van call-audio en microfoon). */
  recordStream: MediaStream;
  micStream: MediaStream | null;
  displayStream: MediaStream | null;
  audioCtx: AudioContext | null;
};

const MIC_STORAGE_KEY = "ai-meetings.micId";

function isMac(): boolean {
  return typeof navigator !== "undefined" && /Mac/i.test(navigator.platform || navigator.userAgent);
}

function micConstraints(micId?: string): MediaTrackConstraints {
  return {
    ...(micId ? { deviceId: { exact: micId } } : {}),
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
  };
}

async function getMicStream(micId?: string): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: micConstraints(micId), video: false });
  } catch (err) {
    // Opgeslagen microfoon bestaat niet meer → standaardmicrofoon proberen
    if (micId && err instanceof DOMException && err.name === "OverconstrainedError") {
      return navigator.mediaDevices.getUserMedia({ audio: micConstraints(), video: false });
    }
    throw err;
  }
}

/**
 * Vraagt toegang tot de audiobronnen. Moet direct vanuit een klik worden aangeroepen
 * (browsers staan schermdelen alleen toe na een gebruikersactie).
 */
export async function acquireCapture(mode: CaptureMode, micId?: string): Promise<Capture> {
  if (mode === "physical") {
    const mic = await getMicStream(micId);
    return { mode, recordStream: mic, micStream: mic, displayStream: null, audioCtx: null };
  }

  // Schermdelen eerst: dit moet binnen de klik-activatie gebeuren.
  const display = await navigator.mediaDevices.getDisplayMedia({
    // 'browser' opent de kiezer op het tabblad-overzicht: op macOS de enige bron met audio.
    video: { displaySurface: "browser" },
    audio: true,
    systemAudio: "include",
    surfaceSwitching: "include",
    selfBrowserSurface: "exclude",
  } as DisplayMediaStreamOptions);

  if (display.getAudioTracks().length === 0) {
    display.getTracks().forEach((t) => t.stop());
    throw new Error(
      isMac()
        ? "Er wordt geen geluid gedeeld. Op een Mac werkt dit via een browsertab: open de call in Chrome/Edge, kies 'Tabblad' en vink 'Tabblad-audio delen' aan."
        : "Er wordt geen geluid gedeeld. Kies het tabblad of scherm van de call en vink 'Audio delen' aan."
    );
  }

  let mic: MediaStream | null = null;
  try {
    mic = await getMicStream(micId);
  } catch {
    // Geen microfoon: dan alleen het geluid van de call opnemen.
    mic = null;
  }

  const audioCtx = new AudioContext();
  const dest = audioCtx.createMediaStreamDestination();
  audioCtx.createMediaStreamSource(display).connect(dest);
  if (mic) audioCtx.createMediaStreamSource(mic).connect(dest);

  return { mode, recordStream: dest.stream, micStream: mic, displayStream: display, audioCtx };
}

export function releaseCapture(c: Capture | null | undefined) {
  if (!c) return;
  c.recordStream.getTracks().forEach((t) => t.stop());
  c.micStream?.getTracks().forEach((t) => t.stop());
  c.displayStream?.getTracks().forEach((t) => t.stop());
  c.audioCtx?.close().catch(() => {});
}

export function captureErrorMessage(err: unknown): string {
  if (err instanceof DOMException) {
    if (err.name === "NotAllowedError") return "Geen toestemming, of het delen is geannuleerd.";
    if (err.name === "NotFoundError") return "Geen microfoon gevonden.";
    if (err.name === "NotReadableError") return "De microfoon is in gebruik door een andere app.";
  }
  return err instanceof Error && err.message ? err.message : "Opname starten mislukt.";
}

/* ------------------------------------------------------------------ */
/* Overdracht van een al gestarte opname naar de meetingpagina          */
/* ------------------------------------------------------------------ */

let pending: { meetingId: string; capture: Capture } | null = null;

export function setPendingCapture(meetingId: string, capture: Capture) {
  if (pending) releaseCapture(pending.capture);
  pending = { meetingId, capture };
}

export function takePendingCapture(meetingId: string): Capture | null {
  if (!pending || pending.meetingId !== meetingId) return null;
  const c = pending.capture;
  pending = null;
  return c;
}

/* ------------------------------------------------------------------ */
/* Microfoonkeuze (onthouden in de browser)                            */
/* ------------------------------------------------------------------ */

export function useMicrophones() {
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  // Keuzelijst verschijnt pas na enumerateDevices, dus geen hydration-verschil.
  const [micId, setMicIdState] = useState<string>(() =>
    typeof window === "undefined" ? "" : localStorage.getItem(MIC_STORAGE_KEY) || ""
  );

  const refresh = useCallback(async (askPermission = false) => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices) return;
    try {
      if (askPermission) {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        s.getTracks().forEach((t) => t.stop());
      }
      const devices = await navigator.mediaDevices.enumerateDevices();
      // Zonder toestemming zijn labels leeg; dan tonen we geen keuzelijst.
      setMics(devices.filter((d) => d.kind === "audioinput" && d.label));
    } catch {
      /* geen toestemming */
    }
  }, []);

  useEffect(() => {
    const md = navigator.mediaDevices;
    if (!md) return;
    // Eerste lijst ophalen zonder toestemmingsvraag.
    md.enumerateDevices()
      .then((devices) => setMics(devices.filter((d) => d.kind === "audioinput" && d.label)))
      .catch(() => {});
    const onChange = () => refresh();
    md.addEventListener("devicechange", onChange);
    return () => md.removeEventListener("devicechange", onChange);
  }, [refresh]);

  const setMicId = useCallback((id: string) => {
    setMicIdState(id);
    if (id) localStorage.setItem(MIC_STORAGE_KEY, id);
    else localStorage.removeItem(MIC_STORAGE_KEY);
  }, []);

  return { mics, micId, setMicId, refresh };
}
