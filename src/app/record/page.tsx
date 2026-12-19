"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import MainLayout from "@/components/layout/MainLayout";
import QuickRecordPanel from "@/components/meeting/QuickRecordPanel";
import HeroArt from "@/components/visual/HeroArt";
import HeroBackground from "@/components/visual/HeroBackground";

function RecordContent() {
  const projectId = useSearchParams().get("projectId");
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-3xl flex-col justify-center gap-5 p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
      <div className="relative overflow-hidden rounded-3xl text-white shadow-pop">
        <HeroBackground />
        <div className="relative flex flex-col items-center px-6 pb-7 pt-4 text-center sm:px-10">
          <HeroArt className="h-auto w-full max-w-[340px] text-indigo-600" />
          <h2 className="-mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Start een meeting</h2>
          <p className="mt-1.5 max-w-md text-sm text-white/75 sm:text-[15px]">
            De opname begint direct. Titel, deelnemers en project pas je later aan.
          </p>
        </div>
      </div>
      <QuickRecordPanel projectId={projectId} />
    </div>
  );
}

export default function RecordPage() {
  return (
    <MainLayout title="Start meeting">
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
          </div>
        }
      >
        <RecordContent />
      </Suspense>
    </MainLayout>
  );
}
