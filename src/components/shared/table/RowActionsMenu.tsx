import { ElementType, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { EllipsisVerticalIcon } from "@heroicons/react/20/solid";

export interface RowAction {
  label: string;
  icon?: ElementType;
  onClick: () => void;
  danger?: boolean;
}

interface RowActionsMenuProps {
  actions: RowAction[];
  className?: string;
}

/**
 * A compact kebab ("...") row-actions menu. Renders a vertical ellipsis trigger
 * that opens a small dropdown of actions on click. Closes on outside-click and
 * on Escape. The dropdown uses the same visual language as the app mega-menus.
 */
export function RowActionsMenu({ actions, className }: RowActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      )
        return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const menuWidth = 176; // w-44
      setCoords({
        top: rect.bottom + 4,
        left: Math.max(8, rect.right - menuWidth),
      });
    }
    setOpen((v) => !v);
  };

  // No operations available for this row → show a muted placeholder instead of
  // an empty kebab so the column reads as "nothing to do here".
  if (actions.length === 0) {
    return <span className="dark:text-dark-400 text-gray-300">—</span>;
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className={clsx(
          "dark:hover:bg-dark-600 inline-flex size-8 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-dark-300",
          className,
        )}
      >
        <EllipsisVerticalIcon className="size-5" />
      </button>

      {open &&
        coords &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ position: "fixed", top: coords.top, left: coords.left }}
            className="dark:border-dark-600 dark:bg-dark-700 z-[1000] w-44 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
          >
            {actions.map((action, i) => {
              const Icon = action.icon;
              return (
                <button
                  key={i}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    action.onClick();
                  }}
                  className={clsx(
                    "flex w-full items-center gap-2 px-4 py-2 text-left text-sm transition-colors",
                    action.danger
                      ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                      : "dark:text-dark-100 dark:hover:bg-dark-600 text-gray-700 hover:bg-gray-100",
                  )}
                >
                  {Icon && <Icon className="size-4 shrink-0" />}
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}

export default RowActionsMenu;
