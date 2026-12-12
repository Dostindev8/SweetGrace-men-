"use client";

import type { CategoryId } from "@/data/catalog";

export type CategoryFilter = CategoryId;

type CategoryTabsProps = {
  selected: CategoryFilter;
  onSelect: (category: CategoryFilter) => void;
};

/** Mockup home-v2: sin "Todos", sin Bizcochos en pills */
const TABS: { id: CategoryFilter; label: string }[] = [
  { id: "cheesecakes", label: "Cheesecakes" },
  { id: "brownies-fondant", label: "Brownies" },
  { id: "otros-postres", label: "Postres" },
  { id: "flanes", label: "Flanes" },
  { id: "galletas", label: "Galletas" },
];

export function CategoryTabs({ selected, onSelect }: CategoryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filtrar postres por categoría"
      className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {TABS.map((tab) => {
        const isActive = selected === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(tab.id)}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap transition ${
              isActive
                ? "bg-[var(--rosa-cta)] text-white shadow-sm"
                : "border border-[var(--rosa)]/25 bg-white text-[var(--tinta)] hover:bg-[var(--rosa-suave)] hover:text-[var(--rosa-texto)]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
