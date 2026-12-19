"use client";

import { useClerk } from "@clerk/nextjs";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import { brand } from "@/lib/brand";

export default function NoAccess({ email }: { email?: string | null }) {
  const { signOut } = useClerk();
  const [busy, setBusy] = useState(false);
  const appLabel = brand.orgName ? `${brand.orgName} ${brand.appName}` : brand.appName;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 px-4">
      <div className="max-w-sm rounded-2xl border border-gray-200/80 bg-white p-8 text-center shadow-pop">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50">
          <Lock className="h-6 w-6 text-indigo-600" />
        </div>
        <h1 className="text-lg font-semibold text-gray-900">Geen toegang</h1>
        {email && (
          <p className="mt-3 rounded-md bg-gray-50 px-3 py-2 text-sm font-medium text-gray-800 break-all">
            Ingelogd als {email}
          </p>
        )}
        <p className="mt-3 text-sm text-gray-500">
          Dit account heeft geen toegang tot {appLabel}. Log uit en log in met een ander account, of vraag de beheerder om toegang.
        </p>
        <Button
          className="mt-6 w-full"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            // Volledige herlaadbeurt, zodat geen verouderde pagina blijft staan.
            await signOut();
            window.location.assign("/sign-in");
          }}
        >
          {busy ? "Bezig met uitloggen…" : "Uitloggen en ander account kiezen"}
        </Button>
      </div>
    </div>
  );
}
