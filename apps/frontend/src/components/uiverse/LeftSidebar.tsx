"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Rocket,
  BarChart2,
  GitBranch,
  Users,
  Settings,
  ChevronDown,
  Folder,
} from "lucide-react";

const navItems = [
  { name: "Overview",     icon: LayoutDashboard, href: "/",  current: true },
  { name: "Initiatives",  icon: Rocket,          href: "#",  current: false },
  { name: "Analytics",    icon: BarChart2,        href: "#",  current: false },
  { name: "Workflows",    icon: GitBranch,        href: "#",  current: false },
  { name: "Team",         icon: Users,            href: "#",  current: false },
];

const workspaces = [
  { name: "Startup Ops",       color: "bg-indigo-500",  active: true },
  { name: "Finance Hub",       color: "bg-emerald-500", active: false },
  { name: "Product Roadmap",   color: "bg-violet-500",  active: false },
];

export function LeftSidebar() {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-border bg-card">
      <nav className="flex-1 space-y-0.5 px-3 pt-4">
        <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
          Main
        </p>

        {navItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
              item.current
                ? "bg-foreground/5 text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <item.icon className="size-4 shrink-0" />
            {item.name}
          </Link>
        ))}

        <div className="mt-5 pt-1">
          <div className="flex items-center justify-between px-2 mb-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
              Workspaces
            </p>
            <ChevronDown className="size-3 text-muted-foreground/40" />
          </div>

          {workspaces.map((ws) => (
            <button
              key={ws.name}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                ws.active
                  ? "text-foreground bg-foreground/5 font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className={`size-2 shrink-0 rounded-full ${ws.color}`} />
              <span className="truncate">{ws.name}</span>
            </button>
          ))}

          <button className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors">
            <Folder className="size-3.5" />
            Browse all
          </button>
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-3">
        <Link
          href="#"
          className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Settings className="size-4 shrink-0" />
          Settings
        </Link>
        <div className="mt-1.5 flex items-center gap-2.5 rounded-lg px-2.5 py-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
            JV
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-foreground">Jerel Velarde</p>
            <p className="truncate text-[10px] text-muted-foreground">Founder · Free plan</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
