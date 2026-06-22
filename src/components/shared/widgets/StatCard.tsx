import { ComponentType, SVGProps } from "react";
import { Link } from "react-router";
import clsx from "clsx";

import { Card } from "@/components/ui";

export interface StatCardProps {
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  value: number | string;
  /** Biến động so kỳ trước, vd "+12%" hoặc "-3" */
  delta?: string;
  /** Tông màu delta */
  deltaTone?: "up" | "down" | "neutral";
  /** Route đích — nếu có, card click được */
  to?: string;
  /** Trạng thái tải */
  loading?: boolean;
}

/**
 * Ô số liệu (number tile) — prop-driven, clickable nếu có `to`.
 */
export function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  deltaTone = "neutral",
  to,
  loading,
}: StatCardProps) {
  const inner = (
    <Card
      skin="shadow"
      className={clsx(
        "flex items-center gap-4 p-4 transition",
        to && "hover:ring-2 hover:ring-[#AD0119]/30",
      )}
    >
      {Icon && (
        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#AD0119]/10 text-[#AD0119] dark:bg-[#AD0119]/20">
          <Icon className="size-6" />
        </div>
      )}
      <div className="min-w-0">
        <p className="dark:text-dark-300 truncate text-sm text-gray-500">
          {label}
        </p>
        {loading ? (
          <div className="dark:bg-dark-500 mt-1.5 h-6 w-16 animate-pulse rounded bg-gray-200" />
        ) : (
          <div className="flex items-baseline gap-2">
            <span className="dark:text-dark-50 text-2xl font-semibold text-gray-800">
              {value}
            </span>
            {delta && (
              <span
                className={clsx(
                  "text-xs font-medium",
                  deltaTone === "up" && "text-green-600 dark:text-green-400",
                  deltaTone === "down" && "text-red-600 dark:text-red-400",
                  deltaTone === "neutral" && "dark:text-dark-300 text-gray-400",
                )}
              >
                {delta}
              </span>
            )}
          </div>
        )}
      </div>
    </Card>
  );

  return to ? (
    <Link to={to} className="block">
      {inner}
    </Link>
  ) : (
    inner
  );
}

export default StatCard;
