import { useMemo } from "react";
import { NavLink, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import { ChevronDownIcon } from "@heroicons/react/20/solid";

import { MegaTopItem, flattenMegaLinks } from "@/app/navigation/buildMegaMenu";
import { navigationIcons } from "@/app/navigation/icons";
import { isRouteActive } from "@/utils/isRouteActive";
import { MegaMenuPanel } from "./MegaMenuPanel";

interface MegaMenuItemProps {
  item: MegaTopItem;
  isOpen: boolean;
  /** True when ANY top item's panel is open (enables hover-to-switch). */
  anyOpen: boolean;
  /** Anchor the panel to the right edge (for triggers near the viewport's right). */
  alignRight?: boolean;
  onOpen: () => void;
  onToggle: () => void;
  onNavigate: () => void;
}

export function MegaMenuItem({
  item,
  isOpen,
  anyOpen,
  alignRight,
  onOpen,
  onToggle,
  onNavigate,
}: MegaMenuItemProps) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const label = item.transKey ? t(item.transKey) : item.title;
  const Icon = item.icon ? navigationIcons[item.icon] : undefined;

  const isActive = useMemo(() => {
    if (item.path) return isRouteActive(item.path, pathname);
    return flattenMegaLinks([item]).some((l) => isRouteActive(l.path, pathname));
  }, [item, pathname]);

  const triggerClass = clsx(
    "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[13px] font-medium whitespace-nowrap transition-colors",
    isActive || isOpen
      ? "text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20"
      : "dark:text-dark-200 dark:hover:bg-dark-600 text-gray-600 hover:bg-gray-100 hover:text-gray-900",
  );

  // Direct link (no panel)
  if (item.path && !item.columns) {
    return (
      <NavLink to={item.path} onClick={onNavigate} className={triggerClass}>
        {Icon && <Icon className="size-3.5 shrink-0 stroke-[1.5]" />}
        <span>{label}</span>
      </NavLink>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        if (anyOpen) onOpen();
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={triggerClass}
      >
        {Icon && <Icon className="size-3.5 shrink-0 stroke-[1.5]" />}
        <span>{label}</span>
        <ChevronDownIcon
          className={clsx(
            "size-3.5 shrink-0 transition-transform",
            isOpen && "rotate-180",
          )}
        />
      </button>
      {isOpen && (
        <MegaMenuPanel
          item={item}
          onNavigate={onNavigate}
          alignRight={alignRight}
        />
      )}
    </div>
  );
}
