"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type ComponentProps,
} from "react";
import { useSearchParams } from "next/navigation";
import MainLayout from "@/components/layout/MainLayout";
import MeetingCard from "@/components/meeting/MeetingCard";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Loader2, Mic } from "lucide-react";

type MeetingRow = ComponentProps<typeof MeetingCard>["meeting"];

function MeetingsContent() {
  const searchParams = useSearchParams();
  const [meetings, setMeetings] = useState<MeetingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [status, setStatus] = useState("all");

  const folderId = searchParams.get("folderId");
  const projectId = searchParams.get("projectId");

  const loadMeetings = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status !== "all") params.set("status", status);
    if (folderId) params.set("folderId", folderId);
    if (projectId) params.set("projectId", projectId);

    const data = await fetch(`/api/meetings?${params}`).then((r) => r.json());
    setMeetings(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [search, status, folderId, projectId]);

  useEffect(() => {
    void loadMeetings();
  }, [loadMeetings]);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-8">
      {/* Filter bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Zoek meetings, notities, transcript..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-10 w-full sm:w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle statussen</SelectItem>
            <SelectItem value="draft">Concept</SelectItem>
            <SelectItem value="completed">Afgerond</SelectItem>
          </SelectContent>
        </Select>
        <Button asChild className="h-10 shrink-0 gap-2">
          <Link href={projectId ? `/record?projectId=${projectId}` : "/record"}>
            <Mic className="h-4 w-4" />
            Start meeting
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        </div>
      ) : meetings.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-gray-300 bg-white/60 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50">
            <Mic className="h-7 w-7 text-indigo-500" />
          </div>
          <div>
            <p className="font-semibold text-gray-800">Geen meetings gevonden</p>
            <p className="mt-1 text-sm text-gray-500">Probeer een andere zoekopdracht of maak een nieuwe meeting aan</p>
          </div>
          <Button asChild size="sm" className="gap-2">
            <Link href={projectId ? `/record?projectId=${projectId}` : "/record"}>
              <Mic className="h-4 w-4" />
              Start meeting
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {meetings.map((m) => (
            <MeetingCard key={m.id} meeting={m} />
          ))}
        </div>
      )}

    </div>
  );
}

export default function MeetingsPage() {
  return (
    <MainLayout title="Meetings">
      <Suspense fallback={
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        </div>
      }>
        <MeetingsContent />
      </Suspense>
    </MainLayout>
  );
}
