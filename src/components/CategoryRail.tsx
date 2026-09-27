"use client";

import { CATEGORIES, type CategoryId } from "@/lib/categories";

type CategoryRailProps = {
  activeCategory: CategoryId;
  availableIds: CategoryId[];
  onCategoryChange: (category: CategoryId) => void;
};

export function CategoryRail({
  activeCategory,
  availableIds,
  onCategoryChange,
}: CategoryRailProps) {
  const visible = CATEGORIES.filter((category) =>
    availableIds.includes(category.id),
  );

  if (visible.length === 0) return null;

  return (
    <>
      {/* Desktop: wider rail, tabs almost fill width with a small inset */}
      <aside className="chrome-glass rail-glass hidden h-full w-44 shrink-0 flex-col overflow-hidden px-1.5 py-2 md:flex lg:w-48 lg:px-2">
        <nav className="min-w-0 flex-1">
          <ul className="flex w-full flex-col gap-0.5">
            {visible.map((category) => {
              const isActive = activeCategory === category.id;

              return (
                <li key={category.id} className="w-full">
                  <button
                    type="button"
                    onClick={() => onCategoryChange(category.id)}
                    className={`block w-full rounded-lg px-3.5 py-1.5 text-left text-sm leading-tight transition-colors duration-[var(--duration-default)] ${
                      isActive
                        ? "rail-tab-active"
                        : "text-muted hover:bg-white/[0.04] hover:text-foreground"
                    }`}
                  >
                    {category.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Mobile: horizontal filters under top bar */}
      <div className="chrome-glass topbar-glass px-5 py-2.5 md:hidden">
        <div className="flex gap-3.5 overflow-x-auto pb-0.5">
          {visible.map((category) => {
            const isActive = activeCategory === category.id;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onCategoryChange(category.id)}
                className={`relative shrink-0 pb-1 text-xs tracking-wide transition-colors ${
                  isActive ? "text-foreground" : "text-muted"
                }`}
              >
                {category.label}
                {isActive && (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-px bg-foreground"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
