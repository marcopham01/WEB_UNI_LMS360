import React from "react";
import { InboxIcon } from "@heroicons/react/24/outline";

interface EmptyStateProps {
  /** Primary message. Kept as `text` for backward compatibility. */
  text?: React.ReactNode;
  /** Optional bold heading shown above the description. */
  title?: React.ReactNode;
  /** Optional icon component (heroicon style). Defaults to an inbox icon. */
  icon?: React.ElementType;
  /** Optional call-to-action (e.g. a "Thêm mới" button). */
  action?: React.ReactNode;
}

export function EmptyState({
  text,
  title,
  icon: Icon = InboxIcon,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="dark:bg-dark-700 mb-4 flex size-16 items-center justify-center rounded-full bg-gray-50">
        <Icon className="dark:text-dark-300 size-8 text-gray-400" />
      </div>
      {title && (
        <p className="dark:text-dark-100 mb-1 text-base font-semibold text-gray-700">
          {title}
        </p>
      )}
      {text && (
        <p className="dark:text-dark-300 max-w-sm text-sm text-gray-500">
          {text}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
