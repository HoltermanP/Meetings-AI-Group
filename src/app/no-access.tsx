"use client";

import { SignOutButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import { brand } from "@/lib/brand";

export default function NoAccess() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 px-4">
      <div className="max-w-sm rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-lg">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50">
          <Lock className="h-6 w-6 text-indigo-600" />
        </div>
        <h1 className="text-lg font-semibold text-gray-900">Geen toegang</h1>
        <p className="mt-2 text-sm text-gray-500">
          Dit account heeft geen toegang tot {brand.orgName ? `${brand.orgName} ${brand.appName}` : brand.appName}. Log in met een ander account of vraag de beheerder om toegang.
        </p>
        <SignOutButton redirectUrl="/sign-in">
          <Button className="mt-6 w-full">Uitloggen</Button>
        </SignOutButton>
      </div>
    </div>
  );
}
