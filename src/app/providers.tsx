"use client";

import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * De root-layout (met de toegangscontrole) rendert Next.js niet opnieuw bij
 * navigatie binnen de app. Wisselt het ingelogde account, dan verversen we
 * daarom de server-render, anders blijft een verouderd scherm staan.
 */
function RefreshOnAccountChange() {
  const { isLoaded, userId } = useAuth();
  const router = useRouter();
  const previous = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (!isLoaded) return;
    const current = userId ?? null;
    if (previous.current !== undefined && previous.current !== current) router.refresh();
    previous.current = current;
  }, [isLoaded, userId, router]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <RefreshOnAccountChange />
      {children}
    </ClerkProvider>
  );
}
