import type { ReactNode } from "react";
import { BottomBar } from "@/components/BottomBar";
import { TopBar, type NavTab } from "@/components/TopBar";

type AppShellProps = {
  children: ReactNode;
  tabs?: readonly NavTab[];
  activeTabId?: string;
  onTabChange?: (id: string) => void;
  /** Full-viewport shell with an internal scroll pane (work pages). */
  fillViewport?: boolean;
  contentClassName?: string;
};

export function AppShell({
  children,
  tabs,
  activeTabId,
  onTabChange,
  fillViewport = false,
  contentClassName = "",
}: AppShellProps) {
  return (
    <div
      className={`flex flex-col bg-background ${
        fillViewport ? "h-screen overflow-hidden" : "min-h-screen md:h-screen md:overflow-hidden"
      }`}
    >
      <div
        className={`flex min-h-0 flex-1 ${
          fillViewport
            ? "flex-col overflow-hidden md:flex-row"
            : "flex-col md:flex-row md:overflow-hidden"
        }`}
      >
        <TopBar
          tabs={tabs}
          activeTabId={activeTabId}
          onTabChange={onTabChange}
        />
        <div
          className={`min-h-0 min-w-0 flex-1 ${
            fillViewport
              ? "flex flex-col overflow-hidden"
              : "md:overflow-y-auto"
          } ${contentClassName}`}
        >
          {children}
        </div>
      </div>
      <BottomBar />
    </div>
  );
}
