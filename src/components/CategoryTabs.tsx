"use client";

import {
  Cake,
  CakeSlice,
  Cookie,
  CupSoda,
  LayoutGrid,
  Square,
  Utensils,
} from "lucide-react";
import { CATEGORIES, type CategoryId } from "@/data/catalog";

export type CategoryFilter = "all" | CategoryId;

type CategoryTabsProps = {
  selected: CategoryFilter;
  onSelect: (category: CategoryFilter) => void;
};

function CategoryIcon({ id }: { id: CategoryFilter }) {
  const cls = "h-4 w-4 shrink-0";
  switch (id) {
    case "all":
      return <LayoutGrid className={cls} aria-hidden="true" />;
    case "cheesecakes":
      return <CakeSlice className={cls} aria-hidden="true" />;
    case "brownies-fondant":
      return <Square className={cls} aria-hidden="true" />;
    case "otros-postres":
      return <CupSoda className={cls} aria-hidden="true" />;
    case "bizcochos":
      return <Cake className={cls} aria-hidden="true" />;
    case "flanes":
      return <Utensils className={cls} aria-hidden="true" />;
    case "galletas":
      return <Cookie className={cls} aria-hidden="true" />;
  }
}

export function CategoryTabs({ selected, onSelect }: CategoryTabsProps) {
  const tabs: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: "Todos" },
    ...CATEGORIES.map((c) => ({ id: c.id as CategoryFilter, label: c.name })),
  ];

  return (
    <div
      role="tablist"
      aria-label="Filtrar postres por categoría"
      className="flex flex-wrap items-center gap-2"
    >
      {tabs.map((tab) => {
        const isActive = selected === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(tab.id)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
              isActive
                ? "bg-[var(--rosa-cta)] text-white shadow-sm"
                : "border border-[var(--rosa)]/25 bg-white text-[var(--tinta)] hover:bg-[var(--rosa-suave)] hover:text-[var(--rosa-texto)]"
            }`}
          >
            <CategoryIcon id={tab.id} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
