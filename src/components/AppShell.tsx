import type { ReactNode } from "react";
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
      className={`flex bg-background ${
        fillViewport
          ? "h-screen flex-col overflow-hidden md:flex-row"
          : "min-h-screen flex-col md:h-screen md:flex-row md:overflow-hidden"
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
  );
}
