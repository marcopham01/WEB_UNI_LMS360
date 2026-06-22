import { ReactNode } from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/20/solid";

interface FilterBarProps {
  /** Optional filter controls (dropdowns, selects) rendered on the left. */
  filters?: ReactNode;
  /** Current search value (controlled). When undefined the search input is hidden. */
  searchValue?: string;
  /** Search change handler. */
  onSearchChange?: (value: string) => void;
  /** Placeholder for the search input. */
  searchPlaceholder?: string;
  /** Right-anchored primary actions (e.g. an "Add new" button). */
  actions?: ReactNode;
  className?: string;
}

/**
 * A single-row filter toolbar: optional left-side filter dropdowns, a flex-1
 * search input, and right-anchored action buttons.
 * All controls share the same h-10 height and neutral gray border style.
 */
export function FilterBar({
  filters,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  actions,
  className,
}: FilterBarProps) {
  return (
    <div
      className={`dark:bg-dark-800 dark:border-dark-600 flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm ${className ?? ""}`}
    >
      {filters}
      {searchValue !== undefined && (
        <div className="dark:border-dark-600 dark:bg-dark-700 flex h-10 min-w-[14rem] flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 transition-colors focus-within:border-gray-400 focus-within:bg-white dark:focus-within:border-gray-500 dark:focus-within:bg-dark-600">
          <MagnifyingGlassIcon className="dark:text-dark-400 size-4 shrink-0 text-gray-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="dark:text-dark-100 w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
          />
        </div>
      )}
      {actions && <div className="ml-auto flex items-center gap-3">{actions}</div>}
    </div>
  );
}

export default FilterBar;
