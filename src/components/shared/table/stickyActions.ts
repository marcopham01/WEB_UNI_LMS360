/** The conventional column id for the row-actions ("Thao tác") column. */
export const ACTIONS_COLUMN_ID = "actions";

export const isActionsColumn = (id: string | undefined) =>
  id === ACTIONS_COLUMN_ID;

/**
 * Tailwind classes that freeze the row-actions column at the trailing edge
 * while the table scrolls horizontally. `head` goes on the `<Th>`, `cell` on
 * the `<Td>`. Both keep a solid background so scrolled content doesn't show
 * through, plus a soft divider on the leading side to set the frozen column
 * apart. z-index sits above normal cells but below dropdown portals.
 */
export const stickyActions = {
  head: "sticky z-[3] ltr:right-0 rtl:left-0 bg-pink-50 dark:bg-dark-800 ltr:shadow-[-6px_0_8px_-6px_rgba(0,0,0,0.12)] rtl:shadow-[6px_0_8px_-6px_rgba(0,0,0,0.12)]",
  cell: "sticky z-[2] ltr:right-0 rtl:left-0 bg-white dark:bg-dark-800 ltr:shadow-[-6px_0_8px_-6px_rgba(0,0,0,0.12)] rtl:shadow-[6px_0_8px_-6px_rgba(0,0,0,0.12)]",
} as const;
