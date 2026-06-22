import React, { useState, useMemo } from "react";
import { ParentMenuItem, ChildMenuItem, type MenuItem } from "./MenuItems";
import nominalClassIcon from "@/assets/train-ops-icons/nominal-class-icon.svg";
import { UniButton } from "@/components/shared/UniButton";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

type SidebarMenuProps = {
  items: MenuItem[];
  onItemClick?: (item: MenuItem) => void;
  activeItemId?: string;
  searchParams?: URLSearchParams;
};

const SidebarMenu = ({
  items,
  onItemClick,
  activeItemId,
  searchParams,
}: SidebarMenuProps) => {
  const { t } = useTranslation();

  const [manualExpandedItems, setManualExpandedItems] = useState<Set<string>>(
    new Set(),
  );
  const isItemActive = useMemo(() => {
    const activeItems = new Set<string>();

    if (!searchParams) return activeItems;

    const contentId = searchParams.get("content_id");
    const chapterId = searchParams.get("chapter_id");

    const checkItemAndChildren = (item: MenuItem): boolean => {
      let hasActiveChild = false;

      if (item.children) {
        for (const child of item.children) {
          if (checkItemAndChildren(child)) {
            hasActiveChild = true;
          }
        }
      }

      if (contentId && item.contentId === contentId) {
        activeItems.add(item.id);
        return true;
      }

      if (!contentId && chapterId && item.chapterId === chapterId) {
        activeItems.add(item.id);
        return true;
      }

      if (hasActiveChild) {
        activeItems.add(item.id);
      }

      return hasActiveChild;
    };

    items.forEach(checkItemAndChildren);

    return activeItems;
  }, [searchParams, items]);

  const expandedItems = useMemo(() => {
    const contentId = searchParams?.get("content_id");

    if (contentId) {
      const shouldExpand = new Set<string>();

      const findAndExpandParents = (item: MenuItem): boolean => {
        if (item.contentId === contentId) {
          return true;
        }

        if (item.children) {
          for (const child of item.children) {
            if (findAndExpandParents(child)) {
              shouldExpand.add(item.id);
              return true;
            }
          }
        }

        return false;
      };

      items.forEach(findAndExpandParents);
      return shouldExpand;
    }

    return manualExpandedItems;
  }, [searchParams, items, manualExpandedItems]);

  const toggleExpanded = (itemId: string) => {
    setManualExpandedItems((prev) => {
      const newSet = new Set<string>();
      if (prev.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    const isExpanded = expandedItems.has(item.id);
    const isActive = isItemActive.has(item.id) || activeItemId === item.id;

    if (level === 0) {
      return (
        <ParentMenuItem
          key={item.id}
          item={item}
          isExpanded={isExpanded}
          isActive={isActive}
          onItemClick={(item: MenuItem) => {
            onItemClick?.(item);
            toggleExpanded(item.id);
          }}
          onToggleExpanded={toggleExpanded}
        >
          {item.children?.map((child) => renderMenuItem(child, level + 1))}
        </ParentMenuItem>
      );
    } else {
      return (
        <ChildMenuItem
          key={item.id}
          item={item}
          isActive={isActive}
          onItemClick={onItemClick}
        >
          {item.children?.map((child) => renderMenuItem(child, level + 1))}
        </ChildMenuItem>
      );
    }
  };

  return (
    <div className="h-full w-80 overflow-y-auto border-r border-gray-200 bg-white">
      <div className="mb-4 flex items-center p-4">
        <div>
          <img
            src={nominalClassIcon}
            alt="Nominal Class Icon"
            className="size-10 bg-white"
          />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Nội dung học tập
        </h1>
      </div>

      <div className="bg-primary-50/20 p-4 text-center">
        <span className="font-bold text-gray-900">MỤC LỤC NỘI DUNG</span>
      </div>

      <div className="py-2">{items.map((item) => renderMenuItem(item))}</div>
    </div>
  );
};

export default SidebarMenu;
