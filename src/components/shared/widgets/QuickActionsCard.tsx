import { ComponentType, SVGProps } from "react";
import { Link } from "react-router";

import { Card } from "@/components/ui";

export interface QuickAction {
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  to: string;
}

export interface QuickActionsCardProps {
  title?: string;
  actions: QuickAction[];
}

/** Lưới nút truy cập nhanh. */
export function QuickActionsCard({ title, actions }: QuickActionsCardProps) {
  return (
    <Card skin="shadow" className="flex h-full flex-col p-4">
      {title && (
        <h3 className="dark:text-dark-100 mb-3 text-sm font-semibold text-gray-700">
          {title}
        </h3>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {actions.map((a, i) => {
          const Icon = a.icon;
          return (
            <Link
              key={i}
              to={a.to}
              className="dark:border-dark-500 dark:hover:bg-dark-600 flex flex-col items-center gap-2 rounded-lg border border-gray-100 p-3 text-center transition hover:border-[#AD0119]/40 hover:bg-[#AD0119]/5"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-[#AD0119]/10 text-[#AD0119] dark:bg-[#AD0119]/20">
                <Icon className="size-5" />
              </span>
              <span className="dark:text-dark-200 text-xs font-medium text-gray-600">
                {a.label}
              </span>
            </Link>
          );
        })}
      </div>
    </Card>
  );
}

export default QuickActionsCard;
