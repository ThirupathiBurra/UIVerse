"use client";

import { TopNav } from "@/components/uiverse/TopNav";
import { LeftSidebar } from "@/components/uiverse/LeftSidebar";
import { MainWorkspace } from "@/components/uiverse/MainWorkspace";
import { AgentPanel } from "@/components/uiverse/AgentPanel";

export default function HomePage() {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <TopNav />
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar />
        <MainWorkspace />
        <AgentPanel />
      </div>
    </div>
  );
}
