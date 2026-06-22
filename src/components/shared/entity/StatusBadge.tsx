import React from "react";

interface StatusBadgeProps {
  isActive?: boolean;
  activeText: React.ReactNode;
  inactiveText: React.ReactNode;
}

export function StatusBadge({
  isActive,
  activeText,
  inactiveText,
}: StatusBadgeProps) {
  return (
    <span
      className={`text-sm font-medium ${isActive ? "text-green-600 dark:text-green-400" : "text-primary-500 dark:text-primary-400"}`}
    >
      {isActive ? activeText : inactiveText}
    </span>
  );
}
