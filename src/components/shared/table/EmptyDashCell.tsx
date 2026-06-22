import React from "react";

/**
 * Default table cell renderer: shows a muted "—" for null / undefined /
 * empty-string values, otherwise renders the raw value. Wire via
 * `useReactTable({ defaultColumn: { cell: EmptyDashCell } })` so plain
 * accessor columns get a consistent placeholder; columns with an explicit
 * `cell` keep their custom rendering.
 */
export function EmptyDashCell({ getValue }: { getValue: () => unknown }) {
  const v = getValue();
  const isEmpty =
    v === null ||
    v === undefined ||
    (typeof v === "string" && v.trim() === "");
  if (isEmpty) {
    return <span className="dark:text-dark-400 text-gray-400">—</span>;
  }
  return <>{v as React.ReactNode}</>;
}

export default EmptyDashCell;
