"use client";

import type { ReactNode } from "react";
import {
  Cake,
  CakeSlice,
  Cookie,
  CupSoda,
  Grid2X2,
  LayoutGrid,
  SquareStack,
} from "lucide-react";
import type { CategoryId } from "@/data/catalog";

export type CategoryFilter = CategoryId | "todos";

type CategoryTabsProps = {
  selected: CategoryFilter;
  onSelect: (category: CategoryFilter) => void;
};

/** Todos + las 6 categorías del catálogo oficial (Bizcochos incluido para que sus 6 productos sean navegables). */
const TABS: {
  id: CategoryFilter;
  label: string;
  icon: ReactNode;
}[] = [
  {
    id: "todos",
    label: "Todos",
    icon: <LayoutGrid className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: "cheesecakes",
    label: "Cheesecakes",
    icon: <CakeSlice className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: "brownies-fondant",
    label: "Brownies",
    icon: <SquareStack className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: "otros-postres",
    label: "Otros Postres",
    icon: <CupSoda className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: "bizcochos",
    label: "Bizcochos",
    icon: <Cake className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: "flanes",
    label: "Flanes",
    icon: <Grid2X2 className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: "galletas",
    label: "Galletas",
    icon: <Cookie className="h-4 w-4" aria-hidden="true" />,
  },
];

export function CategoryTabs({ selected, onSelect }: CategoryTabsProps) {
  return (
    <div className="sg-sticky-cats sticky top-[4.25rem] z-30 -mx-4 border-y border-[var(--rosa)]/15 px-4 py-2 sm:top-[4.75rem] sm:-mx-6 sm:px-6">
      <div
        role="tablist"
        aria-label="Filtrar postres por categoría"
        className="flex snap-x snap-mandatory items-center gap-2 overflow-x-auto scroll-smooth py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {TABS.map((tab) => {
          const isActive = selected === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-current={isActive ? "true" : undefined}
              onClick={() => onSelect(tab.id)}
              className={`inline-flex min-h-[44px] shrink-0 snap-start items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap transition active:scale-[0.97] ${
                isActive
                  ? "bg-[var(--rosa-cta)] text-white shadow-sm"
                  : "border border-[var(--rosa)]/25 bg-white text-[var(--tinta)] hover:bg-[var(--rosa-suave)] hover:text-[var(--rosa-texto)]"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
