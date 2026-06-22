import { ReactNode } from "react";
import clsx from "clsx";

interface TableToolbarProps {
  /** Optional table heading on the leading edge. */
  title?: ReactNode;
  /** Optional count/meta shown next to the title. */
  meta?: ReactNode;
  /** Primary actions on the trailing edge (Add new / Import / Export). */
  actions?: ReactNode;
  className?: string;
}

/**
 * The header row of a table card: table title + count on the leading edge and
 * action buttons on the trailing edge. It carries NO card chrome of its own —
 * it is meant to be passed into a data table's `toolbar` slot so it renders as
 * the top section of the same bordered card as the table (with a divider
 * below). Filtering/search stays in a separate FilterBar above the card.
 */
export function TableToolbar({
  title,
  meta,
  actions,
  className,
}: TableToolbarProps) {
  return (
    <div
      className={clsx("flex flex-wrap items-center gap-3", className)}
    >
      {(title || meta) && (
        <div className="flex min-w-0 items-baseline gap-2">
          {title && (
            <h2 className="dark:text-dark-100 truncate text-base font-semibold text-gray-800">
              {title}
            </h2>
          )}
          {meta && (
            <span className="dark:text-dark-300 shrink-0 text-sm text-gray-500">
              {meta}
            </span>
          )}
        </div>
      )}
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 ltr:ml-auto rtl:mr-auto">
          {actions}
        </div>
      )}
    </div>
  );
}

export default TableToolbar;
