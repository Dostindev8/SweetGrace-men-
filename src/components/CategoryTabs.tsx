"use client";

import { CATEGORIES, type CategoryId } from "@/data/catalog";

export type CategoryFilter = "all" | CategoryId;

type CategoryTabsProps = {
  selected: CategoryFilter;
  onSelect: (category: CategoryFilter) => void;
};

/** Mockup-aligned short labels (text pills, no icons) */
const TAB_LABELS: Record<CategoryFilter, string> = {
  all: "Todos",
  cheesecakes: "Cheesecakes",
  "brownies-fondant": "Brownies",
  "otros-postres": "Postres",
  bizcochos: "Bizcochos",
  flanes: "Flanes",
  galletas: "Galletas",
};

export function CategoryTabs({ selected, onSelect }: CategoryTabsProps) {
  const tabs: CategoryFilter[] = [
    "all",
    ...CATEGORIES.map((c) => c.id as CategoryFilter),
  ];

  return (
    <div
      role="tablist"
      aria-label="Filtrar postres por categoría"
      className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {tabs.map((id) => {
        const isActive = selected === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(id)}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap transition ${
              isActive
                ? "bg-[var(--rosa-cta)] text-white shadow-sm"
                : "border border-[var(--rosa)]/25 bg-white text-[var(--tinta)] hover:bg-[var(--rosa-suave)] hover:text-[var(--rosa-texto)]"
            }`}
          >
            {TAB_LABELS[id]}
          </button>
        );
      })}
    </div>
  );
}
