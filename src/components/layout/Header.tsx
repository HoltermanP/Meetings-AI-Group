"use client";

import { UserButton } from "@clerk/nextjs";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { brand } from "@/lib/brand";

export default function Header({
  title,
  onOpenMobileNav,
}: {
  title?: string;
  onOpenMobileNav?: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-gray-200/60 bg-white/75 px-3 backdrop-blur-md supports-[backdrop-filter]:bg-white/60 sm:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {onOpenMobileNav ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-10 w-10 shrink-0 md:hidden"
            onClick={onOpenMobileNav}
            aria-label="Menu openen"
          >
            <Menu className="h-5 w-5" />
          </Button>
        ) : null}
        <h1 className="truncate text-lg font-semibold tracking-tight text-gray-900">
          {title || brand.appName}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <UserButton
          appearance={{
            elements: {
              avatarBox: "h-8 w-8 ring-2 ring-white shadow-card",
            },
          }}
        />
      </div>
    </header>
  );
}
