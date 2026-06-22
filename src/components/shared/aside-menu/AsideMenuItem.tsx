import { useMemo } from "react";
import { NavLink, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import { ChevronRightIcon } from "@heroicons/react/20/solid";

import { MegaTopItem, flattenMegaLinks } from "@/app/navigation/buildMegaMenu";
import { navigationIcons } from "@/app/navigation/icons";
import { isRouteActive } from "@/utils/isRouteActive";
import { MegaMenuColumn } from "@/components/shared/mega-menu/MegaMenuColumn";

interface AsideMenuItemProps {
  item: MegaTopItem;
  collapsed: boolean;
  /** Whether this item's flyout is currently open (controlled by useMenuAim). */
  isOpen: boolean;
  onItemEnter: (id: string) => void;
  onSubmenuEnter: () => void;
  registerSubmenu: (id: string, el: HTMLElement | null) => void;
  onNavigate?: () => void;
}

/**
 * One main-menu entry in the left aside. The aside shows only the top-level
 * item; its submenu appears as a flyout positioned to the right. Open/close is
 * controlled by the parent's aim-triangle logic, not pure CSS hover.
 */
export function AsideMenuItem({
  item,
  collapsed,
  isOpen,
  onItemEnter,
  onSubmenuEnter,
  registerSubmenu,
  onNavigate,
}: AsideMenuItemProps) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const label = item.transKey ? t(item.transKey) : item.title;
  const Icon = item.icon ? navigationIcons[item.icon] : undefined;
  const columns = item.columns ?? [];
  const hasFlyout = columns.length > 0;

  const isActive = useMemo(() => {
    if (item.path) return isRouteActive(item.path, pathname);
    return flattenMegaLinks([item]).some((l) => isRouteActive(l.path, pathname));
  }, [item, pathname]);

  const triggerClass = clsx(
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
    collapsed && "justify-center px-0",
    isActive || (hasFlyout && isOpen)
      ? "text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20"
      : "dark:text-dark-200 dark:hover:bg-dark-600 text-gray-700 hover:bg-gray-100 hover:text-gray-900",
  );

  const inner = (
    <>
      {Icon && <Icon className="size-5 shrink-0 stroke-[1.5]" />}
      {!collapsed && (
        <span className="flex-1 text-start leading-snug">{label}</span>
      )}
      {!collapsed && hasFlyout && (
        <ChevronRightIcon
          className={clsx(
            "size-4 shrink-0 transition-transform",
            isOpen ? "opacity-100" : "opacity-60",
          )}
        />
      )}
    </>
  );

  return (
    <div
      className="relative"
      onMouseEnter={() => onItemEnter(item.id)}
    >
      {item.path && !hasFlyout ? (
        <NavLink
          to={item.path}
          onClick={onNavigate}
          className={triggerClass}
          title={label}
        >
          {inner}
        </NavLink>
      ) : (
        <button
          type="button"
          className={triggerClass}
          title={label}
          aria-expanded={hasFlyout ? isOpen : undefined}
        >
          {inner}
        </button>
      )}

      {hasFlyout && (
        <div
          ref={(el) => registerSubmenu(item.id, el)}
          onMouseEnter={onSubmenuEnter}
          className={clsx(
            "absolute top-0 z-40 ml-1 ltr:left-full rtl:right-full",
            "transition-[opacity,transform] duration-150",
            isOpen
              ? "visible translate-x-0 opacity-100"
              : "pointer-events-none invisible -translate-x-1 opacity-0",
          )}
        >
          <div className="dark:bg-dark-700 dark:border-dark-600 max-h-[calc(100vh-1.5rem)] min-w-[15rem] overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
            <p className="dark:text-dark-300 mb-1 px-3 pt-1 text-xs font-semibold tracking-wider text-gray-400 uppercase">
              {label}
            </p>
            <div className={clsx(columns.length > 1 && "flex gap-4")}>
              {columns.map((col) => (
                <MegaMenuColumn
                  key={col.id}
                  data={col}
                  showTitle={columns.length > 1}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
