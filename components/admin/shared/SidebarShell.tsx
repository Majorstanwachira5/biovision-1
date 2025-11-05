"use client"

// components/admin/shared/SidebarShell.tsx
import { useState, ReactNode } from "react";
import MainNav from "@/components/admin/main-nav";
import { Sidebar } from "./SideBar";
import { SidebarToggle } from "./SidebarToggle";
import { layout } from '@/lib/biovision5-design';

export function SidebarShell({ children }: { children: ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <SidebarToggle />
      {/* Desktop Sidebar - Hidden on mobile */}
      <div className={`hidden md:block ${isCollapsed ? 'w-16' : 'w-64'} transition-all duration-300 flex-shrink-0`}>
        <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      </div>
      {/* Main Content Area - Full width on mobile */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden w-full md:w-auto">
        <div className="flex-1 overflow-y-auto w-full">
          <header className="w-full pt-16 md:pt-0">
            <MainNav />
          </header>
          <main className="flex-1 p-0 w-full">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
