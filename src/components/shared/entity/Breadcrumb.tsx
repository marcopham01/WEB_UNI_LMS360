import React from "react";
import { ChevronRightIcon } from "@heroicons/react/20/solid";

export interface BreadcrumbItem {
  /** Visible label for the crumb. */
  label: React.ReactNode;
  /** Optional click handler (e.g. navigate back to the parent list). */
  onClick?: () => void;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

/**
 * A small muted breadcrumb for detail screens, e.g. "Học phần › GT1 — Giải tích 1".
 * The last item is rendered as the current (emphasised) location.
 */
export function Breadcrumb({ items, className }: BreadcrumbProps) {
  if (!items.length) return null;
  return (
    <nav
      className={`dark:text-dark-400 flex flex-wrap items-center gap-1 text-xs text-gray-400 ${className ?? ""}`}
      aria-label="breadcrumb"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={idx}>
            {idx > 0 && <ChevronRightIcon className="size-3.5 shrink-0" aria-hidden />}
            {item.onClick && !isLast ? (
              <button
                type="button"
                onClick={item.onClick}
                className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                {item.label}
              </button>
            ) : (
              <span
                className={
                  isLast ? "dark:text-dark-200 font-medium text-gray-600" : undefined
                }
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export default Breadcrumb;
