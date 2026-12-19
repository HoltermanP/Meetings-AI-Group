"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import MainLayout from "@/components/layout/MainLayout";
import QuickRecordPanel from "@/components/meeting/QuickRecordPanel";

function RecordContent() {
  const projectId = useSearchParams().get("projectId");
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-3xl flex-col justify-center gap-5 p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Start een meeting</h2>
        <p className="mt-1 text-sm text-gray-500">
          De opname begint direct. Titel, deelnemers en project pas je later aan.
        </p>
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
