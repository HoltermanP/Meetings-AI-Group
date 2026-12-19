"use client";

import BrandMark from "@/components/layout/BrandMark";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Mic,
  FileText,
  Settings,
  Plus,
  Search,
  ChevronRight,
  Users,
  CheckSquare,
  AudioLines,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import NewProjectDialog from "@/components/project/NewProjectDialog";

type ProjectType = {
  id: string;
  name: string;
  color: string;
  _count: { meetings: number };
};

type SidebarProps = {
  /** Wordt aangeroepen na navigatie (bv. mobiel menu sluiten) */
  onNavigate?: () => void;
};

export default function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeProjectId = searchParams.get("projectId");
  const [projects, setProjects] = useState<ProjectType[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => {});
  }, []);

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/meetings", label: "Meetings", icon: FileText },
    { href: "/acties", label: "Acties", icon: CheckSquare },
    { href: "/record", label: "Opname starten", icon: Mic },
    { href: "/medewerkers", label: "Medewerkers", icon: Users },
    { href: "/stemprofielen", label: "Stemprofielen", icon: AudioLines },
  ];

  const navLink = (active: boolean) =>
    cn(
      "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors md:py-2",
      active
        ? "bg-indigo-50 font-medium text-indigo-700"
        : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900",
    );
  const navIcon = (active: boolean) =>
    cn(
      "h-[18px] w-[18px] shrink-0 transition-colors",
      active ? "text-indigo-600" : "text-gray-400 group-hover:text-gray-600",
    );

  return (
    <aside className="flex h-full min-h-0 w-full flex-col bg-white">
      {/* pr-12 op mobiel: ruimte voor sheet sluitknop */}
      <div className="flex h-16 shrink-0 items-center gap-2 px-5 pr-12 md:pr-5">
        <BrandMark />
      </div>

      {/* Search */}
      <div className="px-3 pb-2 pt-1">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Zoek meetings…"
            className="h-9 border-transparent bg-gray-100/80 pl-9 text-sm shadow-none hover:border-transparent focus-visible:bg-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && searchQuery) {
                onNavigate?.();
                window.location.href = `/meetings?search=${encodeURIComponent(searchQuery)}`;
              }
            }}
          />
        </div>
      </div>

      {/* Nav */}
      <nav className="min-h-0 flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="space-y-0.5 px-3 py-2">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link key={href} href={href} onClick={() => onNavigate?.()} className={navLink(active)}>
                  <Icon className={navIcon(active)} />
                  {label}
                </Link>
              );
            })}

            {/* Projects section */}
            <div className="pt-6">
              <div className="flex items-center justify-between px-3 pb-1.5">
                <button
                  type="button"
                  onClick={() => setProjectsExpanded(!projectsExpanded)}
                  className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400 hover:text-gray-600"
                >
                  Projecten
                  <ChevronRight
                    className={cn("h-3 w-3 transition-transform", projectsExpanded && "rotate-90")}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setNewProjectOpen(true)}
                  className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                  aria-label="Nieuw project"
                  title="Nieuw project"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {projectsExpanded && (
                <div className="space-y-0.5">
                  {projects.map((project) => {
                    const active = pathname === `/projects/${project.id}`;
                    return (
                      <Link
                        key={project.id}
                        href={`/projects/${project.id}`}
                        onClick={() => onNavigate?.()}
                        className={navLink(active)}
                      >
                        <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center">
                          <span
                            className="h-2.5 w-2.5 rounded-full ring-4"
                            style={{ backgroundColor: project.color, ["--tw-ring-color" as string]: project.color + "22" }}
                          />
                        </span>
                        <span className="min-w-0 flex-1 truncate">{project.name}</span>
                        <span
                          className={cn(
                            "rounded-full px-1.5 text-[11px] tabular-nums",
                            active ? "text-indigo-600" : "text-gray-400",
                          )}
                        >
                          {project._count.meetings}
                        </span>
                      </Link>
                    );
                  })}
                  {projects.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setNewProjectOpen(true)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-400 hover:bg-gray-100/80 hover:text-gray-600 md:py-2"
                    >
                      <Plus className="h-[18px] w-[18px]" />
                      Nieuw project
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </nav>

      {newProjectOpen && (
        <NewProjectDialog
          onClose={() => setNewProjectOpen(false)}
          onCreated={(project) => {
            setProjects((prev) => [...prev, project].sort((a, b) => a.name.localeCompare(b.name)));
            setNewProjectOpen(false);
          }}
        />
      )}

      {/* Bottom nav */}
      <div className="border-t border-gray-100 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Link href="/settings" onClick={() => onNavigate?.()} className={navLink(pathname === "/settings")}>
          <Settings className={navIcon(pathname === "/settings")} />
          Instellingen
        </Link>
      </div>
    </aside>
  );
}
