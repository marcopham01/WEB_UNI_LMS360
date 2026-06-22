import React from "react";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";

type MenuItem = {
  id: string;
  title: string;
  type: "lesson" | "topic" | "subtopic";
  isExpanded?: boolean;
  isHidden?: boolean;
  children?: MenuItem[];
  contentId?: string;
  chapterId?: string;
};

// ParentMenuItem Component
type ParentMenuItemProps = {
  item: MenuItem;
  isExpanded: boolean;
  isActive: boolean;
  onItemClick?: (item: MenuItem) => void;
  onToggleExpanded: (itemId: string) => void;
  children: React.ReactNode;
};

export const ParentMenuItem = ({
  item,
  isExpanded,
  isActive,
  onItemClick,
  onToggleExpanded,
  children,
}: ParentMenuItemProps) => {
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div className="parent-menu-item bg-primary-50/50 my-2 select-none">
      <div
        className={`parent-menu-header hover:bg-primary-100 flex cursor-pointer items-center gap-2 p-4 font-bold transition-all duration-200 ${
          isActive
            ? "bg-primary-500 hover:bg-primary-600 text-white"
            : "hover:text-primary-600 text-gray-700"
        } ${isExpanded ? "bg-primary-50" : ""}`}
        onClick={() => onItemClick?.(item)}
      >
        {/* Title */}
        <span className="parent-menu-title flex-1 text-sm font-semibold">
          {item.title}
        </span>

        {/* Icons */}
        <div className="parent-menu-actions flex items-center gap-1">
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpanded(item.id);
              }}
              className="parent-menu-toggle cursor-pointer rounded p-1 transition-colors duration-200 hover:bg-white/20"
            >
              {isActive || isExpanded ? (
                <ChevronUpIcon className="h-4 w-4" />
              ) : (
                <ChevronDownIcon className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Children */}
      {hasChildren && (isActive || isExpanded) && <div>{children}</div>}
    </div>
  );
};

// ChildMenuItem Component
type ChildMenuItemProps = {
  item: MenuItem;
  isActive: boolean;
  onItemClick?: (item: MenuItem) => void;
  children?: React.ReactNode;
};

export const ChildMenuItem = ({
  item,
  isActive,
  onItemClick,
  children,
}: ChildMenuItemProps) => {
  return (
    <div className="border-primary-50 border-b">
      <div
        className={`child-menu-header flex cursor-pointer items-center gap-2 px-8 py-4 font-medium transition-all duration-200 ${
          isActive
            ? "bg-primary-50 text-primary-500 border-primary-500 border-l-4"
            : "text-gray-900"
        }`}
        onClick={() => onItemClick?.(item)}
      >
        {/* Title */}
        <span className="child-menu-title flex-1 text-sm">{item.title}</span>
      </div>
    </div>
  );
};

// Export types for use in other components
export type { MenuItem };
