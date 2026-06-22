import { Link } from "react-router";
import clsx from "clsx";

import { Card } from "@/components/ui";

export interface ListRow {
  label: string;
  value?: string | number;
  /** Nhãn trạng thái nhỏ bên phải */
  badge?: string;
  badgeTone?: "warning" | "danger" | "info" | "success" | "neutral";
}

export interface ListCardProps {
  title: string;
  rows: ListRow[];
  /** Route "Xem tất cả" */
  to?: string;
  emptyText: string;
  /** Nhãn link xem tất cả */
  viewAllLabel?: string;
  loading?: boolean;
}

const TONE_CLASS: Record<NonNullable<ListRow["badgeTone"]>, string> = {
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  danger: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
  info: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  success: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300",
  neutral: "dark:bg-dark-500 dark:text-dark-200 bg-gray-100 text-gray-600",
};

/** Thẻ danh sách hàng — kèm link "Xem tất cả" và empty state. */
export function ListCard({
  title,
  rows,
  to,
  emptyText,
  viewAllLabel = "Xem tất cả",
  loading,
}: ListCardProps) {
  return (
    <Card skin="shadow" className="flex h-full flex-col p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="dark:text-dark-100 text-sm font-semibold text-gray-700">
          {title}
        </h3>
        {to && (
          <Link
            to={to}
            className="text-xs font-medium text-[#AD0119] hover:underline"
          >
            {viewAllLabel}
          </Link>
        )}
      </div>
      {loading ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="dark:bg-dark-500 h-9 w-full animate-pulse rounded bg-gray-100"
            />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="dark:text-dark-300 py-6 text-center text-sm text-gray-400">
          {emptyText}
        </p>
      ) : (
        <ul className="dark:divide-dark-500 divide-y divide-gray-100">
          {rows.map((r, i) => (
            <li
              key={i}
              className="flex items-center justify-between gap-2 py-2 text-sm"
            >
              <span className="dark:text-dark-100 min-w-0 truncate text-gray-700">
                {r.label}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                {r.value !== undefined && (
                  <span className="dark:text-dark-300 text-gray-500">
                    {r.value}
                  </span>
                )}
                {r.badge && (
                  <span
                    className={clsx(
                      "rounded-full px-2 py-0.5 text-xs font-medium",
                      TONE_CLASS[r.badgeTone ?? "neutral"],
                    )}
                  >
                    {r.badge}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default ListCard;
