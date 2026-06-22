import { ComponentType, SVGProps } from "react";
import { Link } from "react-router";
import clsx from "clsx";

import { Card } from "@/components/ui";

export type AlertTone = "warning" | "danger" | "info";

export interface AlertCardProps {
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  value: number | string;
  tone: AlertTone;
  to?: string;
  loading?: boolean;
}

const TONE: Record<
  AlertTone,
  { ring: string; iconBg: string; text: string }
> = {
  warning: {
    ring: "ring-amber-300/60 dark:ring-amber-500/40",
    iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300",
    text: "text-amber-600 dark:text-amber-300",
  },
  danger: {
    ring: "ring-red-300/60 dark:ring-red-500/40",
    iconBg: "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-300",
    text: "text-red-600 dark:text-red-300",
  },
  info: {
    ring: "ring-blue-300/60 dark:ring-blue-500/40",
    iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300",
    text: "text-blue-600 dark:text-blue-300",
  },
};

/** KPI nổi bật cần chú ý — tone cảnh báo/nguy hiểm/thông tin. */
export function AlertCard({
  icon: Icon,
  label,
  value,
  tone,
  to,
  loading,
}: AlertCardProps) {
  const t = TONE[tone];
  const inner = (
    <Card
      skin="shadow"
      className={clsx(
        "flex items-center gap-4 p-4 ring-1",
        t.ring,
        to && "transition hover:ring-2",
      )}
    >
      {Icon && (
        <div className={clsx("flex size-12 shrink-0 items-center justify-center rounded-lg", t.iconBg)}>
          <Icon className="size-6" />
        </div>
      )}
      <div className="min-w-0">
        <p className="dark:text-dark-300 truncate text-sm text-gray-500">
          {label}
        </p>
        {loading ? (
          <div className="dark:bg-dark-500 mt-1.5 h-6 w-12 animate-pulse rounded bg-gray-200" />
        ) : (
          <span className={clsx("text-2xl font-semibold", t.text)}>{value}</span>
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

export default AlertCard;
